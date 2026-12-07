import katex from 'katex';
import { visit } from 'unist-util-visit';
import { MATH } from './math-pattern.mjs';

/*
 * remark-math only sees Markdown text. Raw HTML blocks and `render html`
 * figures bypass it, so render their static $…$ / $$…$$ formulas with KaTeX at
 * build time; rehype-raw later parses raw HTML blocks and rehypeArticle treats
 * them like any other formula.
 */
const RAW_SKIPPED = new Set(['script', 'style', 'textarea']);
const SKIPPED = new Set([
  'code',
  'pre',
  'kbd',
  'samp',
  'svg',
  'math',
  'template',
]);
const TOKEN = /<!--[\s\S]*?-->|<\/?[A-Za-z][^<>]*>/g;
const ENTITIES = {
  '&lt;': '<',
  '&gt;': '>',
  '&amp;': '&',
  '&quot;': '"',
  '&#39;': "'",
  '&nbsp;': ' ',
};

// A dollar sign or a TeX bracket means formulas. Template literals (${x}),
// regex replacement groups ($1, $&), and regex end-anchors ($/, $), $]) are
// JavaScript's own dollars.
function scriptHasMath(source) {
  return /\$|\\[([]/.test(source.replace(/\$(?:[{&\d/)\]])/g, ''));
}

const katexCache = new Map();
function renderCachedKatex(source, displayMode, allowHtmlClass, throwOnError) {
  const key = `${displayMode ? 1 : 0}${allowHtmlClass ? 1 : 0}${throwOnError ? 1 : 0}:${source}`;
  let rendered = katexCache.get(key);
  if (rendered === undefined) {
    rendered = katex.renderToString(source, {
      displayMode,
      throwOnError,
      ...(allowHtmlClass
        ? {
            trust: (context) => context.command === '\\htmlClass',
            strict: (code) => (code === 'htmlExtension' ? 'ignore' : 'warn'),
          }
        : { strict: 'error' }),
    });
    katexCache.set(key, rendered);
  }
  return rendered;
}

export function processHtmlMath(
  html,
  { allowHtmlClass = false, displayWrapper = false, throwOnError = true } = {},
) {
  let result = '';
  let last = 0;
  let skipped;
  let skipDepth = 0;
  let hasStaticMath = false;
  let hasDynamicMath = false;

  const renderText = (text) => {
    if (!text.includes('$') && !text.includes('\\')) return text;
    return text.replace(MATH, (_, block, bracket, paren, inline) => {
      hasStaticMath = true;
      const display = block ?? bracket;
      const source = (display ?? paren ?? inline).replace(
        /&(?:lt|gt|amp|quot|#39|nbsp);/g,
        (entity) => ENTITIES[entity],
      );
      const rendered = renderCachedKatex(
        source,
        display !== undefined,
        allowHtmlClass,
        throwOnError,
      );
      if (display === undefined)
        return `<span class="math-inline">${rendered}</span>`;
      return displayWrapper
        ? `<span class="math-display">${rendered}</span>`
        : rendered;
    });
  };

  TOKEN.lastIndex = 0;
  for (let match; (match = TOKEN.exec(html));) {
    const text = html.slice(last, match.index);
    result += skipped ? text : renderText(text);
    result += match[0];
    last = TOKEN.lastIndex;

    const tag = match[0].match(/^<(\/?)([A-Za-z][\w-]*)/);
    if (!tag) continue;
    const closing = Boolean(tag[1]);
    const name = tag[2].toLowerCase();
    const selfClosing = match[0].endsWith('/>');

    if (skipped) {
      if (name === skipped) {
        if (closing) {
          skipDepth -= 1;
          if (skipDepth === 0) skipped = undefined;
        } else if (!selfClosing) {
          skipDepth += 1;
        }
      }
      continue;
    }

    if (closing || selfClosing) continue;

    // Raw-text elements (<script>, <style>, <textarea>) end at their first
    // matching closing tag; skip past them directly so JS/CSS never confuse the tokenizer.
    if (RAW_SKIPPED.has(name)) {
      const close = new RegExp(`</${name}\\s*>`, 'i');
      const rest = html.slice(last);
      const end = close.exec(rest);
      const body = end ? rest.slice(0, end.index) : rest;
      if (name === 'script' && scriptHasMath(body)) hasDynamicMath = true;
      result += end ? rest.slice(0, end.index + end[0].length) : rest;
      last += end ? end.index + end[0].length : rest.length;
      TOKEN.lastIndex = last;
      continue;
    }

    if (
      SKIPPED.has(name) ||
      /\b(?:data-no-math|contenteditable)\b/i.test(match[0])
    ) {
      skipped = name;
      skipDepth = 1;
    }
  }

  const tail = html.slice(last);
  result += skipped ? tail : renderText(tail);
  return { html: result, hasStaticMath, hasDynamicMath };
}

export function renderHtmlMath(html, options) {
  return processHtmlMath(html, options).html;
}

export function remarkHtmlMath() {
  return (tree, file) => {
    visit(tree, 'html', (node) => {
      if (!/[$\\]/.test(node.value)) return;
      try {
        node.value = renderHtmlMath(node.value);
      } catch (error) {
        file.fail(`HTML 里的公式有误：${error.message}`, node);
      }
    });
  };
}
