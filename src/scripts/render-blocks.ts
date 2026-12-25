import sansFont from '@fontsource-variable/source-sans-3/files/source-sans-3-latin-wght-normal.woff2?url';
import sansItalicFont from '@fontsource-variable/source-sans-3/files/source-sans-3-latin-wght-italic.woff2?url';
import monoFont from '@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2?url';
import mathMainFont from 'katex/dist/fonts/KaTeX_Main-Regular.woff2?url';
import mathItalicFont from 'katex/dist/fonts/KaTeX_Math-Italic.woff2?url';
import { MATH } from '../lib/math-pattern.mjs';

type Katex = typeof import('katex').default;

const figures = [
  ...document.querySelectorAll<HTMLElement>(
    '.prose .render-block[data-source]',
  ),
];

if (figures.length > 0) {
  const fontUrl = (url: string) => new URL(url, location.href).href;
  const latinExtra =
    'size-adjust:108%;ascent-override:96%;descent-override:30%;line-gap-override:0%;unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-2013,U+2015-2017,U+201A-201B,U+201E-2025,U+2027-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD;';
  const fontFace = (
    family: string,
    weight: string,
    style: string,
    url: string,
    extra = '',
  ) =>
    `@font-face{font-family:'${family}';font-weight:${weight};font-style:${style};font-display:swap;${extra}src:url('${fontUrl(url)}') format('woff2')}`;
  const uiFonts =
    fontFace(
      'Source Sans 3 Variable',
      '200 900',
      'normal',
      sansFont,
      latinExtra,
    ) +
    fontFace(
      'Source Sans 3 Variable',
      '200 900',
      'italic',
      sansItalicFont,
      latinExtra,
    ) +
    fontFace('JetBrains Mono Variable', '100 800', 'normal', monoFont);
  // Non-math frames still get KaTeX_Main/Math for SVG/MathML labels; math frames
  // inherit all 20 KaTeX faces directly from the shared katex stylesheet.
  const fallbackMathFonts =
    fontFace('KaTeX_Main', '400', 'normal', mathMainFont) +
    fontFace('KaTeX_Math', '400', 'italic', mathItalicFont);

  // The host owns vertical scrolling, so viewport scrollbars must not narrow
  // the measurement. Media queries see the frame, which on phones is the
  // viewport less 40px of page margin: 680px matches the 720px prose breakpoint.
  // Block padding (negated in prose.css) gives top/bottom focus rings room;
  // left/right rings that would cross an edge switch to inset via focusin.
  const baseStyle = `${uiFonts}
    *,*::before,*::after{box-sizing:border-box}
    html{background:transparent;overflow-y:clip}
    body{display:flow-root;margin:0;padding:6px 0;min-width:0;background:transparent;color:var(--text);font:17px/1.9 var(--font-sans);font-optical-sizing:auto;overflow-wrap:break-word;-webkit-font-smoothing:antialiased}
    body>svg{display:block;margin-inline:auto}
    b,strong,th{font-weight:600}
    sub,sup{line-height:0}
    button,input,select,textarea{font:inherit;color:inherit}
    code,pre,kbd,samp{font-family:var(--font-mono);font-variant-ligatures:none}
    math{font-family:KaTeX_Main,var(--font-serif)}
    math mi{font-family:KaTeX_Math;font-style:italic;text-transform:none}
    math mtext{font-family:var(--font-sans)}
    img,svg,canvas{max-width:100%;height:auto}
    :focus-visible{outline:2px solid var(--accent);outline-offset:4px}
    [data-ring-inside]{outline-offset:-2px!important}
    @media(max-width:680px){body{font-size:16px;line-height:1.85}}
  `;
  const mathExtraStyle =
    '.katex{font-size:1.055em}.math-display{display:block;margin:1em 0;overflow-x:auto;overflow-y:hidden;text-align:center}.math-display>.katex-display{margin:0}';
  const SKIPPED =
    'script,style,code,pre,textarea,kbd,samp,svg,math,template,.katex,[data-no-math],[contenteditable]';
  const katexOptions = {
    throwOnError: false,
    // \htmlClass{name}{…} gives part of a formula one of the block's own
    // classes, so a term can share the colour of the handle that moves it.
    trust: (context: { command: string }) => context.command === '\\htmlClass',
    strict: (code: string) => (code === 'htmlExtension' ? 'ignore' : 'warn'),
  };

  const themeSnapshots = new Map<string, string>();
  let customPropNames: string[] | undefined;
  let katexCssHref: string | null | undefined;
  let katexPromise: Promise<Katex> | undefined;
  const mounted = new Set<HTMLIFrameElement>();
  const visibleFrames = new Set<HTMLIFrameElement>();
  const frameVisibility = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const frame = entry.target as HTMLIFrameElement;
        if (entry.isIntersecting) {
          visibleFrames.add(frame);
          syncTheme(frame);
        } else {
          visibleFrames.delete(frame);
        }
      }
    },
    { rootMargin: '200px 0px' },
  );

  function currentTheme(): { theme: string; css: string } {
    const root = document.documentElement;
    const theme = root.dataset.theme!;
    let css = themeSnapshots.get(theme);
    if (css !== undefined) return { theme, css };
    const style = getComputedStyle(root);
    customPropNames ??= [...style].filter((name) => name.startsWith('--'));
    const variables = customPropNames
      .map((name) => `${name}:${style.getPropertyValue(name)};`)
      .join('');
    css = `:root{color-scheme:${theme};${variables}}`;
    themeSnapshots.set(theme, css);
    return { theme, css };
  }

  // Reuse the page's built KaTeX stylesheet directly so every math frame shares
  // the browser's cached stylesheet and all KaTeX @font-face rules without
  // duplicating CSS or shuffling font buffers over postMessage.
  function getKatexCssHref(): string | null {
    if (katexCssHref !== undefined) return katexCssHref;
    // Fast path: match the standalone built katex.<hash>.css stylesheet directly.
    const direct = document.querySelector<HTMLLinkElement>(
      'link[rel="stylesheet"][href*="katex"]',
    );
    if (direct?.href) {
      katexCssHref = direct.href;
      return katexCssHref;
    }
    for (const sheet of document.styleSheets) {
      let rules: CSSRuleList;
      try {
        rules = sheet.cssRules;
      } catch {
        continue;
      }
      let hasKatex = false;
      let hasProse = false;
      for (const rule of rules) {
        if (rule instanceof CSSStyleRule) {
          if (rule.selectorText.includes('.katex-html')) hasKatex = true;
          else if (rule.selectorText.includes('.prose')) hasProse = true;
        }
      }
      if (!hasKatex) continue;
      if (sheet.href && !hasProse) {
        katexCssHref = sheet.href;
        return katexCssHref;
      }
      const base = sheet.href || location.href;
      const css = [...rules]
        .filter(
          (rule) =>
            (rule instanceof CSSFontFaceRule &&
              rule.style.getPropertyValue('font-family').includes('KaTeX_')) ||
            (rule instanceof CSSStyleRule &&
              rule.selectorText.includes('.katex')),
        )
        .map((rule) =>
          rule.cssText.replace(/url\((['"]?)([^)'"]+)\1\)/g, (_, quote, url) =>
            url.startsWith('data:')
              ? `url(${quote}${url}${quote})`
              : `url("${new URL(url, base).href}")`,
          ),
        )
        .join('');
      katexCssHref = URL.createObjectURL(new Blob([css], { type: 'text/css' }));
      return katexCssHref;
    }
    katexCssHref = null;
    return null;
  }

  function loadKatex(): Promise<Katex> {
    return (katexPromise ??= import('katex').then((module) => module.default));
  }

  const mathCache = new Map<string, string>();
  function renderFormula(
    katex: Katex,
    tex: string,
    displayMode: boolean,
  ): string {
    const key = `${displayMode ? 'D' : 'I'}:${tex}`;
    let html = mathCache.get(key);
    if (html === undefined) {
      html = katex.renderToString(tex, { ...katexOptions, displayMode });
      if (mathCache.size >= 256) mathCache.clear();
      mathCache.set(key, html);
    }
    return html;
  }

  function renderText(node: Text, doc: Document, katex: Katex): void {
    const text = node.data;
    if (!text.includes('$') && !text.includes('\\')) return;
    if (!node.parentElement || node.parentElement.closest(SKIPPED)) return;
    let fragment: DocumentFragment | undefined;
    let last = 0;
    MATH.lastIndex = 0;
    for (let match; (match = MATH.exec(text));) {
      fragment ??= doc.createDocumentFragment();
      const display = match[1] ?? match[2];
      const holder = doc.createElement('span');
      holder.className = display === undefined ? 'math-inline' : 'math-display';
      holder.innerHTML = renderFormula(
        katex,
        display ?? match[3] ?? match[4],
        display !== undefined,
      );
      fragment.append(text.slice(last, match.index), holder);
      last = MATH.lastIndex;
    }
    if (!fragment) return;
    fragment.append(text.slice(last));
    node.replaceWith(fragment);
  }

  function renderMath(root: Node, doc: Document, katex: Katex): void {
    if (root.nodeType === Node.TEXT_NODE) {
      renderText(root as Text, doc, katex);
      return;
    }
    if (
      root.nodeType === Node.ELEMENT_NODE &&
      (root as Element).closest(SKIPPED)
    )
      return;
    const walker = doc.createTreeWalker(
      root,
      NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT,
      (node) =>
        node.nodeType === Node.ELEMENT_NODE
          ? (node as Element).matches(SKIPPED)
            ? NodeFilter.FILTER_REJECT
            : NodeFilter.FILTER_SKIP
          : NodeFilter.FILTER_ACCEPT,
    );
    const texts: Text[] = [];
    while (walker.nextNode()) texts.push(walker.currentNode as Text);
    for (const text of texts) renderText(text, doc, katex);
  }

  function syncTheme(frame: HTMLIFrameElement): void {
    const doc = frame.contentDocument;
    const win = frame.contentWindow;
    if (!doc || !win) return;
    const { theme, css } = currentTheme();
    if (doc.documentElement.dataset.theme === theme) return;
    doc.documentElement.dataset.theme = theme;
    const style = doc.getElementById('article-render-theme');
    if (style) style.textContent = css;
    win.dispatchEvent(
      new (win as Window & typeof globalThis).CustomEvent('themechange', {
        detail: theme,
      }),
    );
  }

  function frameDocument(source: string, needsMathCss: boolean): string {
    const { theme, css } = currentTheme();
    const katexHref = needsMathCss ? getKatexCssHref() : null;
    const style = katexHref
      ? baseStyle + mathExtraStyle
      : fallbackMathFonts + baseStyle + (needsMathCss ? mathExtraStyle : '');
    const katexLink = katexHref
      ? `<link rel="stylesheet" href="${katexHref}">`
      : '';
    // Fragments go straight to the browser parser; full documents retain their attributes.
    if (!/<(?:!doctype\b|\/?(?:html|head|body)\b)/i.test(source))
      return `<!doctype html><html lang="${document.documentElement.lang}" data-theme="${theme}"><head>${katexLink}<style>${style}</style><style id="article-render-theme">${css}</style>${source}</html>`;
    const content = new DOMParser().parseFromString(source, 'text/html');
    content.documentElement.lang = document.documentElement.lang;
    content.documentElement.dataset.theme = theme;
    const base = content.createElement('style');
    base.textContent = style;
    const themeStyle = content.createElement('style');
    themeStyle.id = 'article-render-theme';
    themeStyle.textContent = css;
    const injected: HTMLElement[] = [base, themeStyle];
    if (katexHref) {
      const link = content.createElement('link');
      link.rel = 'stylesheet';
      link.href = katexHref;
      injected.unshift(link);
    }
    content.head.prepend(...injected);
    return `<!doctype html>${content.documentElement.outerHTML}`;
  }

  function attachFrame(
    frame: HTMLIFrameElement,
    katexReady?: Promise<Katex>,
  ): void {
    const doc = frame.contentDocument;
    const win = frame.contentWindow;
    if (!doc || !win || !doc.body) return;

    syncTheme(frame);

    let previousHeight = -1;
    let measurementPending = false;
    const reportHeight = (): void => {
      measurementPending = false;
      const scrollbar = win.innerHeight - doc.documentElement.clientHeight;
      const height =
        Math.ceil(
          Math.max(
            doc.body.scrollHeight,
            doc.body.getBoundingClientRect().height,
          ),
        ) + scrollbar;
      if (height === previousHeight) return;
      previousHeight = height;
      frame.style.height = `${height}px`;
    };
    const scheduleHeight = (): void => {
      if (measurementPending) return;
      measurementPending = true;
      // Animation frames can be suspended for diagrams below the viewport.
      queueMicrotask(reportHeight);
    };

    reportHeight();
    new ResizeObserver(scheduleHeight).observe(doc.body);
    win.addEventListener('resize', scheduleHeight);
    void doc.fonts.ready.then(scheduleHeight);

    let ringed: Element | undefined;
    doc.addEventListener('focusin', ({ target }) => {
      ringed?.removeAttribute('data-ring-inside');
      ringed = undefined;
      if (!target || (target as Node).nodeType !== Node.ELEMENT_NODE) return;
      const element = target as Element;
      const style = win.getComputedStyle(element);
      if (style.outlineStyle === 'none') return;
      const reach =
        parseFloat(style.outlineWidth) + parseFloat(style.outlineOffset);
      const box = element.getBoundingClientRect();
      const view = doc.documentElement;
      if (
        box.left >= reach &&
        box.top >= reach &&
        box.right + reach <= view.clientWidth &&
        box.bottom + reach <= view.clientHeight
      )
        return;
      element.setAttribute('data-ring-inside', '');
      ringed = element;
    });

    if (katexReady) {
      void katexReady.then((katex) => {
        if (!frame.isConnected) return;
        const bodyText = doc.body.textContent ?? '';
        if (bodyText.includes('$') || bodyText.includes('\\')) {
          renderMath(doc.body, doc, katex);
          scheduleHeight();
        }
        // Scripts keep writing formulas as readers drag and click.
        const observer = new MutationObserver((records) => {
          for (const record of records) {
            if (record.type === 'characterData') {
              renderText(record.target as Text, doc, katex);
            } else {
              for (const node of record.addedNodes) {
                if (node.isConnected) renderMath(node, doc, katex);
              }
            }
          }
          observer.takeRecords();
        });
        observer.observe(doc.body, {
          childList: true,
          subtree: true,
          characterData: true,
        });
      });
    }
  }

  function renderFigure(figure: HTMLElement): void {
    const target = figure.querySelector<HTMLElement>('.render-canvas')!;
    const source = figure.dataset.source!;
    delete figure.dataset.source;
    const math = figure.dataset.math;
    const katexReady = math === 'dynamic' ? loadKatex() : undefined;
    figure.classList.add('is-rendering');
    try {
      const frame = document.createElement('iframe');
      frame.title = target.getAttribute('aria-label')!;
      frame.height = '1';
      frame.addEventListener(
        'load',
        () => {
          attachFrame(frame, katexReady);
          figure.classList.remove('is-rendering');
          figure.classList.add('is-rendered');
        },
        { once: true },
      );
      frame.srcdoc = frameDocument(source, Boolean(math));
      target.replaceChildren(frame);
      mounted.add(frame);
      frameVisibility.observe(frame);
    } catch (error) {
      console.error(error);
      figure.classList.remove('is-rendering');
      const message = document.createElement('p');
      message.className = 'render-error';
      message.setAttribute('role', 'status');
      message.textContent = '图示暂时无法显示。';
      target.replaceChildren(message);
    }
  }

  let deferredThemeSync = 0;
  new MutationObserver(() => {
    clearTimeout(deferredThemeSync);
    for (const frame of visibleFrames) syncTheme(frame);
    // Defer offscreen iframes until the theme transition finishes so their
    // style recalculation never blocks the View Transition snapshot.
    if (mounted.size > visibleFrames.size) {
      deferredThemeSync = window.setTimeout(() => {
        for (const frame of mounted) syncTheme(frame);
      }, 800);
    }
  }).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });
  window.addEventListener('resize', () => {
    themeSnapshots.clear();
  });

  // Mount figures only as the reader approaches them (or before printing) so
  // offscreen diagrams and dynamic KaTeX never contend with opening an article.
  const pending = new Set(figures);

  const mount = (figure: HTMLElement): void => {
    if (!pending.delete(figure)) return;
    observer.unobserve(figure);
    renderFigure(figure);
  };

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) mount(entry.target as HTMLElement);
      }
    },
    { rootMargin: '1200px 0px' },
  );

  const arm = (): void => {
    for (const figure of pending) observer.observe(figure);
  };
  if ((document as Document & { prerendering?: boolean }).prerendering) {
    document.addEventListener('prerenderingchange', arm, { once: true });
  } else {
    arm();
  }
  window.addEventListener('beforeprint', () => {
    for (const figure of [...pending]) mount(figure);
    for (const frame of mounted) syncTheme(frame);
  });
}
