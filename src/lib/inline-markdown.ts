import katex from 'katex';
import { Marked, type Token, type Tokens } from 'marked';
import {
  stickerAt,
  stickerAttributes,
  stickerClasses,
} from './stickers/catalog.mjs';

const INLINE_MATH =
  /^(?:\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]|\\\(([\s\S]+?)\\\)|\$(?![\s$])((?:\\[\s\S]|[^$\n\\])+?)(?<![\s\\])\$(?![\d$]))/;

function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function unescapeHtml(text: string): string {
  return text
    .replaceAll('&quot;', '"')
    .replaceAll('&#39;', "'")
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&amp;', '&');
}

const mathCache = new Map<string, string>();
function renderMath(tex: string): string {
  let html = mathCache.get(tex);
  if (html === undefined) {
    html = katex.renderToString(tex, { strict: 'error' });
    mathCache.set(tex, html);
  }
  return html;
}

function renderSticker(sticker: {
  id: string;
  label: string;
  caption?: string;
}): string {
  const attributes = Object.entries(stickerAttributes(sticker))
    .map(([name, value]) => `${name}="${value}"`)
    .join(' ');
  return `<img class="${stickerClasses(sticker).join(' ')}" ${attributes}>`;
}

function earliestIndex(source: string, needles: string[]): number {
  let best = -1;
  for (const needle of needles) {
    const index = source.indexOf(needle);
    if (index !== -1 && (best === -1 || index < best)) best = index;
  }
  return best;
}

function precededByAlnum(tokens: Token[]): boolean {
  const previous = tokens.at(-1)?.raw;
  return Boolean(previous && /[A-Za-z0-9]$/.test(previous));
}

function createDelimiterExtension(name: string, marker: string, tag: string) {
  const escaped = marker.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const first = marker[0];
  const pattern = new RegExp(
    `^${escaped}(?![\\s${first === '+' ? '\\+' : first}])((?:\\\\[\\s\\S]|[^${first === '+' ? '\\+' : first}\\n]|${first === '+' ? '\\+' : first}(?!${first === '+' ? '\\+' : first}))+?)(?<!\\s)${escaped}`,
  );
  return {
    name,
    level: 'inline' as const,
    start: (source: string) => source.indexOf(marker),
    tokenizer(
      this: { lexer: { inlineTokens: (src: string) => Token[] } },
      source: string,
      tokens: Token[],
    ) {
      if (precededByAlnum(tokens)) return undefined;
      const match = pattern.exec(source);
      if (!match) return undefined;
      return {
        type: name,
        raw: match[0],
        text: match[1],
        tokens: this.lexer.inlineTokens(match[1]),
      };
    },
    renderer(
      this: { parser: { parseInline: (tokens: Token[]) => string } },
      token: Tokens.Generic,
    ) {
      return `<${tag}>${this.parser.parseInline(token.tokens ?? [])}</${tag}>`;
    },
  };
}

// Post titles, descriptions and life excerpts are one line of Markdown, with
// math typeset by KaTeX under the same strict rules as the article body,
// ==mark== / ++underline++, and :id: stickers.
const markdown = new Marked({
  extensions: [
    {
      name: 'sticker',
      level: 'inline',
      start: (source) => source.indexOf(':'),
      tokenizer(source) {
        const hit = stickerAt(source, 0);
        if (hit)
          return {
            type: 'sticker',
            raw: source.slice(0, hit.end),
            sticker: hit.sticker,
          };
      },
      renderer: ({ sticker }) => renderSticker(sticker),
    },
    {
      name: 'math',
      level: 'inline',
      start: (source) => earliestIndex(source, ['$', '\\(', '\\[']),
      tokenizer(source) {
        const match = INLINE_MATH.exec(source);
        if (!match) return undefined;
        const text = (match[1] ?? match[2] ?? match[3] ?? match[4]).trim();
        if (!text) return undefined;
        return { type: 'math', raw: match[0], text };
      },
      renderer: ({ text }) => renderMath(text),
    },
    createDelimiterExtension('mark', '==', 'mark'),
    createDelimiterExtension('underline', '++', 'u'),
  ],
});

const inlineHtmlCache = new Map<string, string>();
export function inlineHtml(source: string): string {
  let html = inlineHtmlCache.get(source);
  if (html === undefined) {
    html = markdown.parseInline(source, { async: false });
    inlineHtmlCache.set(source, html);
  }
  return html;
}

// A command becomes the character KaTeX draws for it (\varphi → φ, \to → →).
// Commands that need an argument, such as \sqrt, keep their name.
const commandCache = new Map<string, string>();
function commandText(command: string): string {
  let text = commandCache.get(command);
  if (text !== undefined) return text;
  try {
    text = katex
      .renderToString(command, { output: 'mathml' })
      .replace(/<annotation.*<\/annotation>|<[^>]+>|⁡/gs, '');
  } catch {
    text = command.slice(1);
  }
  commandCache.set(command, text);
  return text;
}

export function texText(tex: string): string {
  return tex
    .replace(/\\([%$&#_{}])/g, '$1')
    .replace(/\\[,;:! ]/g, ' ')
    .replace(/\\[A-Za-z]+/g, (command, offset: number) => {
      const text = commandText(command);
      // A name such as log needs the space TeX would set after a letter: n log n.
      const spaced =
        /^\p{L}{2,}$/u.test(text) &&
        /[\p{L}\p{N}]/u.test(tex.charAt(offset - 1));
      return spaced ? ` ${text}` : text;
    })
    .replace(/[{}]/g, '')
    .replace(/\s+(?=%)/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokensText(tokens: Token[]): string {
  return tokens
    .map((token) => {
      if (token.type === 'math') return texText(token.text);
      if (token.type === 'sticker') return `[${token.sticker.label}]`;
      if ('tokens' in token && token.tokens) return tokensText(token.tokens);
      return 'text' in token ? unescapeHtml(token.text) : '';
    })
    .join('');
}

function lexInline(source: string): Token[] {
  return new markdown.Lexer(markdown.defaults).inlineTokens(source);
}

// The same line as plain text, for <title>, meta tags, RSS and the search index.
const inlineTextCache = new Map<string, string>();
export function inlineText(source: string): string {
  let text = inlineTextCache.get(source);
  if (text === undefined) {
    text = tokensText(lexInline(source)).replace(/\s+/g, ' ').trim();
    inlineTextCache.set(source, text);
  }
  return text;
}

const WRAP_TAG: Record<string, string> = {
  strong: 'strong',
  em: 'em',
  del: 'del',
  mark: 'mark',
  underline: 'u',
};

// Renders inline Markdown (including KaTeX math) truncated by visible length
// so a formula or HTML tag is never sliced in half.
export function inlineExcerptHtml(
  source: string,
  limit: number,
  { stickers = 'text' }: { stickers?: 'image' | 'text' } = {},
): string {
  let remaining = limit;
  let truncated = false;

  const takePlain = (value: string): string => {
    const plain = unescapeHtml(value);
    if (plain.length <= remaining) {
      remaining -= plain.length;
      return escapeHtml(plain);
    }
    truncated = true;
    const slice = plain.slice(0, Math.max(0, remaining)).trimEnd();
    remaining = 0;
    return escapeHtml(slice);
  };

  const renderTokens = (tokens: Token[]): string => {
    let html = '';
    for (const token of tokens) {
      if (truncated) break;
      if (token.type === 'math') {
        const visible = texText(token.text).length;
        if (visible > remaining && remaining < limit) {
          truncated = true;
          break;
        }
        remaining = Math.max(0, remaining - visible);
        html += renderMath(token.text);
      } else if (token.type === 'sticker') {
        const label = `[${token.sticker.label}]`;
        if (label.length > remaining && remaining < limit) {
          truncated = true;
          break;
        }
        remaining = Math.max(0, remaining - label.length);
        html +=
          stickers === 'image'
            ? renderSticker(token.sticker)
            : escapeHtml(label);
      } else if (token.type === 'codespan') {
        const piece = takePlain(token.text);
        if (piece) html += `<code>${piece}</code>`;
      } else if (token.type === 'escape') {
        html += takePlain(token.text);
      } else if (token.type === 'br') {
        html += takePlain(' ');
      } else if ('tokens' in token && token.tokens) {
        const inner = renderTokens(token.tokens);
        const tag = WRAP_TAG[token.type];
        html += tag && inner ? `<${tag}>${inner}</${tag}>` : inner;
      } else if ('text' in token) {
        html += takePlain(token.text);
      }
    }
    return html;
  };

  const html = renderTokens(lexInline(source)).trim();
  return truncated ? `${html.replace(/\s+$/, '')}…` : html;
}
