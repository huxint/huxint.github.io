/*
 * KaTeX keeps display equations on one line. Instead of putting the whole
 * equation into a horizontal scroller, measure it once fonts have loaded and
 * gently scale it down until it fits the reading column. A too-wide inline
 * expression becomes a centred mini equation for the same reason.
 */
// Copying a selection that holds formulas puts their LaTeX source on the
// clipboard, in $…$ and $$…$$, instead of the scattered glyphs.
import 'katex/contrib/copy-tex';

const proseBlocks = [...document.querySelectorAll<HTMLElement>('.prose')];
const displayEntries = [
  ...document.querySelectorAll<HTMLElement>('.prose .katex-display'),
].map((math) => {
  const katex = math.querySelector<HTMLElement>(':scope > .katex')!;
  const body = math.querySelector<HTMLElement>('.math-body');
  const html = body?.parentElement ?? null;
  const tag = html?.querySelector<HTMLElement>(':scope > .tag') ?? null;
  return { math, target: body ?? katex, html, tag };
});
const inlineEntries = [
  ...document.querySelectorAll<HTMLElement>('.prose .math-inline'),
].map((math) => ({
  math,
  katex: math.querySelector<HTMLElement>(':scope > .katex')!,
  container: null as HTMLElement | null,
}));

const BLOCK_TAGS = new Set([
  'P',
  'LI',
  'TD',
  'TH',
  'DD',
  'DT',
  'BLOCKQUOTE',
  'DIV',
  'FIGCAPTION',
  'H1',
  'H2',
  'H3',
  'H4',
  'H5',
  'H6',
  'SUMMARY',
]);

let mathFrame = 0;

function zoomToFit(katex: HTMLElement, availableWidth: number): void {
  // Font metrics change in steps at smaller zoom levels, so remeasure each reduction.
  for (let pass = 0; pass < 8; pass += 1) {
    const zoom = parseFloat(getComputedStyle(katex).zoom);
    const width = Math.max(
      katex.scrollWidth * zoom,
      katex.getBoundingClientRect().width,
    );
    if (width <= availableWidth + 0.5) return;
    katex.style.setProperty(
      '--math-zoom',
      ((zoom * (availableWidth - 1)) / width).toFixed(4),
    );
  }
}

function fitMath(): void {
  // Phase 1: reset only formulas that were previously scaled or promoted.
  for (const { target } of displayEntries) {
    if (target.style.getPropertyValue('--math-zoom'))
      target.style.removeProperty('--math-zoom');
  }
  for (const { math, katex } of inlineEntries) {
    if (math.classList.contains('math-inline-block'))
      math.classList.remove('math-inline-block');
    if (katex.style.getPropertyValue('--math-zoom'))
      katex.style.removeProperty('--math-zoom');
  }

  // Phase 2: read all dimensions in a single layout pass.
  const displayOverflow: { target: HTMLElement; available: number }[] = [];
  let displayPadding: number | undefined;
  let numberedGap: number | undefined;
  for (const { math, target, html, tag } of displayEntries) {
    let available: number;
    if (html && tag) {
      numberedGap ??= parseFloat(getComputedStyle(html).columnGap);
      available =
        html.clientWidth - tag.getBoundingClientRect().width - numberedGap;
    } else {
      if (displayPadding === undefined) {
        const style = getComputedStyle(math);
        displayPadding =
          parseFloat(style.paddingLeft) + parseFloat(style.paddingRight);
      }
      available = math.clientWidth - displayPadding;
    }
    const width = Math.max(
      target.scrollWidth,
      target.getBoundingClientRect().width,
    );
    if (width > available + 0.5) displayOverflow.push({ target, available });
  }

  const inlineOverflow: { math: HTMLElement; katex: HTMLElement }[] = [];
  const containerWidths = new Map<HTMLElement, number>();
  for (const entry of inlineEntries) {
    if (!entry.container) {
      let container = entry.math.parentElement!;
      while (
        !BLOCK_TAGS.has(container.tagName) &&
        getComputedStyle(container).display === 'inline'
      )
        container = container.parentElement!;
      entry.container = container;
    }
    let containerWidth = containerWidths.get(entry.container);
    if (containerWidth === undefined) {
      containerWidth = entry.container.clientWidth;
      containerWidths.set(entry.container, containerWidth);
    }
    if (entry.katex.getBoundingClientRect().width > containerWidth + 0.5)
      inlineOverflow.push({ math: entry.math, katex: entry.katex });
  }

  // Phase 3: apply zoom only to formulas that actually overflow.
  for (const { target, available } of displayOverflow)
    zoomToFit(target, available);
  for (const { math } of inlineOverflow)
    math.classList.add('math-inline-block');
  for (const { math, katex } of inlineOverflow)
    zoomToFit(katex, math.clientWidth);

  mathFrame = 0;
}

function scheduleMathFit(): void {
  if (mathFrame) return;
  mathFrame = requestAnimationFrame(fitMath);
}

if (displayEntries.length || inlineEntries.length) {
  if (document.fonts.status === 'loaded') scheduleMathFit();
  else void document.fonts.ready.then(scheduleMathFit);
  window.addEventListener('resize', scheduleMathFit, { passive: true });
  window.addEventListener('pageshow', scheduleMathFit);

  const knownWidths = new WeakMap<HTMLElement, number>();
  const observer = new ResizeObserver((entries) => {
    let widthChanged = false;
    for (const entry of entries) {
      const prose = entry.target as HTMLElement;
      if (knownWidths.get(prose) === prose.clientWidth) continue;
      knownWidths.set(prose, prose.clientWidth);
      widthChanged = true;
    }
    if (widthChanged) scheduleMathFit();
  });
  for (const prose of proseBlocks) {
    knownWidths.set(prose, prose.clientWidth);
    observer.observe(prose);
  }
}
