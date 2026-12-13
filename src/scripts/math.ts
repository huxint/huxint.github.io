/*
 * KaTeX keeps display equations on one line. Instead of putting the whole
 * equation into a horizontal scroller, measure it once fonts have loaded and
 * gently scale it down until it fits the reading column. A too-wide inline
 * expression becomes a centred mini equation for the same reason.
 */
// Copying a selection that holds formulas puts their LaTeX source on the
// clipboard, in $…$ and $$…$$, instead of the scattered glyphs.
import 'katex/contrib/copy-tex';

interface DisplayEntry {
  kind: 'display';
  math: HTMLElement;
  target: HTMLElement;
  html: HTMLElement | null;
  tag: HTMLElement | null;
  fittedAt: number;
}

interface InlineEntry {
  kind: 'inline';
  math: HTMLElement;
  katex: HTMLElement;
  container: HTMLElement | null;
  fittedAt: number;
}

type MathEntry = DisplayEntry | InlineEntry;

const proseBlocks = [...document.querySelectorAll<HTMLElement>('.prose')];
const entryByElement = new WeakMap<Element, MathEntry>();
const allEntries: MathEntry[] = [];

for (const math of document.querySelectorAll<HTMLElement>(
  '.prose .katex-display',
)) {
  const katex = math.querySelector<HTMLElement>(':scope > .katex')!;
  const body = math.querySelector<HTMLElement>('.math-body');
  const html = body?.parentElement ?? null;
  const tag = html?.querySelector<HTMLElement>(':scope > .tag') ?? null;
  const entry: DisplayEntry = {
    kind: 'display',
    math,
    target: body ?? katex,
    html,
    tag,
    fittedAt: -1,
  };
  entryByElement.set(math, entry);
  allEntries.push(entry);
}

for (const math of document.querySelectorAll<HTMLElement>(
  '.prose .math-inline',
)) {
  const entry: InlineEntry = {
    kind: 'inline',
    math,
    katex: math.querySelector<HTMLElement>(':scope > .katex')!,
    container: null,
    fittedAt: -1,
  };
  entryByElement.set(math, entry);
  allEntries.push(entry);
}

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
let layoutEpoch = 1;
let fontsReady = document.fonts.status === 'loaded';
const visibleEntries = new Set<MathEntry>();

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

function fitVisibleMath(): void {
  mathFrame = 0;
  if (!fontsReady || visibleEntries.size === 0) return;

  const displayBatch: DisplayEntry[] = [];
  const inlineBatch: InlineEntry[] = [];
  for (const entry of visibleEntries) {
    if (entry.fittedAt === layoutEpoch) continue;
    entry.fittedAt = layoutEpoch;
    if (entry.kind === 'display') displayBatch.push(entry);
    else inlineBatch.push(entry);
  }
  if (!displayBatch.length && !inlineBatch.length) return;

  // Phase 1: reset only formulas in this batch that were previously scaled or promoted.
  for (const { target } of displayBatch) {
    if (target.style.getPropertyValue('--math-zoom'))
      target.style.removeProperty('--math-zoom');
  }
  for (const { math, katex } of inlineBatch) {
    if (math.classList.contains('math-inline-block'))
      math.classList.remove('math-inline-block');
    if (katex.style.getPropertyValue('--math-zoom'))
      katex.style.removeProperty('--math-zoom');
  }

  // Phase 2: read dimensions of only near-viewport formulas so offscreen
  // content-visibility:auto subtrees remain skipped during initial load.
  const displayOverflow: { target: HTMLElement; available: number }[] = [];
  let displayPadding: number | undefined;
  let numberedGap: number | undefined;
  for (const { math, target, html, tag } of displayBatch) {
    if (math.offsetParent === null) continue;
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
    if (available <= 0) continue;
    const width = Math.max(
      target.scrollWidth,
      target.getBoundingClientRect().width,
    );
    if (width > available + 0.5) displayOverflow.push({ target, available });
  }

  const inlineOverflow: { math: HTMLElement; katex: HTMLElement }[] = [];
  const containerWidths = new Map<HTMLElement, number>();
  for (const entry of inlineBatch) {
    if (entry.math.offsetParent === null) continue;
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
    if (
      containerWidth > 0 &&
      entry.katex.getBoundingClientRect().width > containerWidth + 0.5
    )
      inlineOverflow.push({ math: entry.math, katex: entry.katex });
  }

  // Phase 3: apply zoom only to formulas that actually overflow.
  for (const { target, available } of displayOverflow)
    zoomToFit(target, available);
  for (const { math } of inlineOverflow)
    math.classList.add('math-inline-block');
  for (const { math, katex } of inlineOverflow)
    zoomToFit(katex, math.clientWidth);
}

function scheduleMathFit(): void {
  if (mathFrame || !fontsReady) return;
  mathFrame = requestAnimationFrame(fitVisibleMath);
}

function invalidateAndRefit(): void {
  layoutEpoch += 1;
  scheduleMathFit();
}

if (allEntries.length > 0) {
  const intersectionObserver = new IntersectionObserver(
    (records) => {
      let added = false;
      for (const record of records) {
        const entry = entryByElement.get(record.target);
        if (!entry) continue;
        if (record.isIntersecting) {
          visibleEntries.add(entry);
          if (entry.fittedAt !== layoutEpoch) added = true;
        } else {
          visibleEntries.delete(entry);
        }
      }
      if (added) scheduleMathFit();
    },
    { rootMargin: '1200px 0px' },
  );
  for (const entry of allEntries) intersectionObserver.observe(entry.math);

  if (!fontsReady) {
    void document.fonts.ready.then(() => {
      fontsReady = true;
      invalidateAndRefit();
    });
  }

  window.addEventListener('resize', invalidateAndRefit, { passive: true });
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) invalidateAndRefit();
  });

  const knownWidths = new WeakMap<HTMLElement, number>();
  const resizeObserver = new ResizeObserver((entries) => {
    let widthChanged = false;
    for (const entry of entries) {
      const prose = entry.target as HTMLElement;
      const width = Math.round(entry.contentRect.width);
      const prev = knownWidths.get(prose);
      knownWidths.set(prose, width);
      if (prev !== undefined && prev !== width) widthChanged = true;
    }
    if (widthChanged) invalidateAndRefit();
  });
  for (const prose of proseBlocks) resizeObserver.observe(prose);
}
