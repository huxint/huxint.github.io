import { changeView } from './change-view';

// The contents: which section is being read, and jumps that land on their
// heading. The mark beside the current entry is placed by the styles.

const RING_CIRCUMFERENCE = 2 * Math.PI * 7.5;

interface TocEntry {
  link: HTMLAnchorElement;
  id: string;
  sectionId: string;
}

export function initArticleToc(onFirstMeasure?: () => () => void): void {
  const article = document.querySelector<HTMLElement>(
    'article[data-pagefind-body]',
  );
  const progress = document.querySelector<HTMLElement>(
    '.reading-progress span',
  );
  if (!article || !progress) {
    if (onFirstMeasure) requestAnimationFrame(() => onFirstMeasure()());
    return;
  }

  const sidebar = document.querySelector<HTMLElement>('[data-toc]');
  const scrollBox = sidebar?.querySelector<HTMLElement>('[data-toc-scroll]');
  const mobileToc =
    document.querySelector<HTMLDetailsElement>('[data-mobile-toc]');
  const fab = document.querySelector<HTMLButtonElement>('[data-toc-fab]');
  const fabRing = fab?.querySelector<SVGCircleElement>('[data-toc-fab-ring]');
  const fabTitle = fab?.querySelector<HTMLElement>('[data-toc-fab-title]');
  const sheet = document.querySelector<HTMLDialogElement>('[data-toc-sheet]');
  const sheetBody = sheet?.querySelector<HTMLElement>('[data-toc-sheet-body]');
  const footer = document.querySelector<HTMLElement>('.post-footer');

  const toEntry = (link: HTMLAnchorElement): TocEntry => ({
    link,
    id: decodeURIComponent(link.hash.slice(1)),
    sectionId: link.dataset.tocSection!,
  });
  const entries: TocEntry[] = [
    ...document.querySelectorAll<HTMLAnchorElement>('[data-toc-link]'),
  ].map(toEntry);
  const groups = [
    ...document.querySelectorAll<HTMLElement>('[data-toc-group]'),
  ];
  // The sidebar comes first in the page, so these are its links.
  const entryById = new Map<string, TocEntry>();
  for (const entry of entries)
    if (!entryById.has(entry.id)) entryById.set(entry.id, entry);

  const headings = [...entryById.keys()]
    .map((id) => document.getElementById(id))
    .filter((el): el is HTMLElement => el !== null);
  const headingTops = new Float64Array(headings.length);

  if (fabRing) {
    fabRing.style.strokeDasharray = `${RING_CIRCUMFERENCE}`;
    fabRing.style.strokeDashoffset = `${RING_CIRCUMFERENCE}`;
  }

  let scrollInset = 84;
  let insetDirty = true;
  let articleTop = 0;
  let articleHeight = 1;
  let articleBottom = 1;
  let mobileTocBottom = -1;
  let footerTop = Infinity;
  // The heading the reader asked for. It stays highlighted and in place until
  // they scroll away from it.
  let held:
    | { heading: HTMLElement; goal?: number; rest: number; y: number }
    | undefined;
  let glideFrame = 0;
  let keepInViewTimer = 0;
  let activeId: string | undefined;
  let activeSectionId: string | undefined;
  let pendingFrame = false;
  let layoutDirty = true;
  let sidebarVisible = false;
  let fabVisible = false;
  let proseBlocks: Element[] | undefined;
  let lastFabShown: boolean | undefined;
  let lastFabDash = '';
  let sheetPopulated = false;
  let firstMeasure = onFirstMeasure;

  function readScrollInset(): number {
    const parsed = parseFloat(
      getComputedStyle(document.documentElement).scrollPaddingTop,
    );
    return Number.isFinite(parsed) ? parsed : 84;
  }

  function readScrollFades(): [boolean, boolean] {
    if (!scrollBox) return [false, false];
    return [
      scrollBox.scrollTop > 4,
      scrollBox.scrollTop + scrollBox.clientHeight < scrollBox.scrollHeight - 4,
    ];
  }

  function applyScrollFades([top, bottom]: [boolean, boolean]): void {
    scrollBox?.classList.toggle('has-top-fade', top);
    scrollBox?.classList.toggle('has-bottom-fade', bottom);
  }

  // Strictly separate layout reads from style writes so a single layout pass suffices.
  function measure(): void {
    layoutDirty = false;
    if (insetDirty) {
      scrollInset = readScrollInset();
      insetDirty = false;
    }

    const articleRect = article!.getBoundingClientRect();
    articleTop = articleRect.top + scrollY;
    articleHeight = articleRect.height;
    articleBottom = articleRect.bottom + scrollY;
    headings.forEach((heading, index) => {
      headingTops[index] = heading.getBoundingClientRect().top + scrollY;
    });

    mobileTocBottom =
      mobileToc && mobileToc.offsetParent !== null
        ? mobileToc.getBoundingClientRect().bottom + scrollY
        : -1;
    footerTop = footer
      ? footer.getBoundingClientRect().top + scrollY
      : Infinity;
    sidebarVisible = Boolean(sidebar && sidebar.offsetParent !== null);
    fabVisible = mobileTocBottom >= 0 && Boolean(fab);
    const fades = readScrollFades();
    const commitFirst = firstMeasure?.();
    firstMeasure = undefined;

    // Write phase after all geometry reads finish.
    if (sidebarVisible) applyScrollFades(fades);
    commitFirst?.();
  }

  // Brings the current entry back when the list has scrolled it out of sight.
  function keepInView(): void {
    keepInViewTimer = 0;
    const link = activeId ? entryById.get(activeId)?.link : undefined;
    if (!sidebarVisible || !scrollBox || !link) return;
    applyScrollFades(readScrollFades());
    const box = scrollBox.getBoundingClientRect();
    const entry = link.getBoundingClientRect();
    const margin = 48;
    if (entry.top >= box.top + margin && entry.bottom <= box.bottom - margin)
      return;
    scrollBox.scrollTo({
      top:
        scrollBox.scrollTop +
        (entry.top - box.top) -
        (box.height - entry.height) * 0.42,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'instant'
        : 'smooth',
    });
  }

  function updateFabVisibility(show: boolean): void {
    if (!fab || show === lastFabShown) return;
    lastFabShown = show;
    fab.classList.toggle('is-visible', show);
    fab.setAttribute('aria-hidden', String(!show));
    fab.tabIndex = show ? 0 : -1;
  }

  function populateSheet(): void {
    const source = mobileToc?.querySelector('.mobile-toc-list');
    if (sheetPopulated || !sheetBody || !source) return;
    sheetPopulated = true;
    const clone = source.cloneNode(true) as HTMLElement;
    sheetBody.replaceChildren(clone);
    entries.push(
      ...[...clone.querySelectorAll<HTMLAnchorElement>('[data-toc-link]')].map(
        toEntry,
      ),
    );
  }

  function activateToc(id: string | undefined): void {
    if (id === activeId) return;
    activeId = id;
    const entry = id ? entryById.get(id) : undefined;
    const sectionChanged = entry?.sectionId !== activeSectionId;
    activeSectionId = entry?.sectionId;

    for (const { link, id: entryId } of entries) {
      if (entryId === id) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
    if (sectionChanged)
      for (const group of groups)
        group.classList.toggle(
          'is-active',
          group.dataset.tocGroup === activeSectionId,
        );
    if (fabTitle && entry) fabTitle.textContent = entry.link.textContent;

    // Once the section that opened has reached its height.
    clearTimeout(keepInViewTimer);
    keepInViewTimer = window.setTimeout(keepInView, sectionChanged ? 300 : 0);
  }

  function updateReadingPosition(): void {
    if (layoutDirty) measure();

    const y = scrollY;
    const distance = Math.max(1, articleHeight - innerHeight + scrollInset);
    const fraction = Math.min(
      1,
      Math.max(0, (y - articleTop + scrollInset) / distance),
    );
    progress!.style.transform = `scaleX(${fraction})`;

    if (headings.length) {
      const cursorY = y + scrollInset + 16;
      let currentId = headings[0].id;
      if (held && entryById.has(held.heading.id)) {
        currentId = held.heading.id;
      } else if (articleBottom - y <= innerHeight) {
        currentId = headings.at(-1)!.id;
      } else {
        for (let i = 0; i < headings.length; i++) {
          if (headingTops[i] <= cursorY) currentId = headings[i].id;
          else break;
        }
      }
      activateToc(currentId);

      if (fabVisible) {
        const dash = (RING_CIRCUMFERENCE * (1 - fraction)).toFixed(2);
        if (fabRing && dash !== lastFabDash) {
          lastFabDash = dash;
          fabRing.style.strokeDashoffset = dash;
        }
        updateFabVisibility(
          y > mobileTocBottom - scrollInset && y + innerHeight <= footerTop,
        );
      }
    }

    pendingFrame = false;
  }

  function scheduleReadingPosition(): void {
    if (pendingFrame) return;
    pendingFrame = true;
    requestAnimationFrame(updateReadingPosition);
  }

  function offsetOf(heading: HTMLElement): number {
    return heading.getBoundingClientRect().top - scrollInset;
  }

  function release(): void {
    cancelAnimationFrame(glideFrame);
    glideFrame = 0;
    held = undefined;
  }

  // Puts the held heading `goal` pixels below its resting place.
  function place(goal: number): void {
    if (!held) return;
    held.goal = goal;
    window.scrollBy({
      top: offsetOf(held.heading) - goal,
      behavior: 'instant',
    });
    held.rest = offsetOf(held.heading);
    held.y = scrollY;
  }

  // Runs after layout and before paint, so a figure that takes its real height
  // above the heading never shows as a jump.
  function keepHeld(): void {
    if (held?.goal === undefined) return;
    if (Math.abs(offsetOf(held.heading) - held.goal) >= 1) place(held.goal);
  }

  // Blocks far from the screen are empty, at a guessed height, until the
  // browser gets to them. Fill the ones about to show and aim again, until
  // nothing on the screen is new.
  function moveTo(heading: HTMLElement): void {
    held = { heading, rest: 0, y: scrollY };
    proseBlocks ??= [
      ...article!.querySelectorAll(
        '.prose > :nth-child(n + 12):not(h2, h3, h4, h5, h6)',
      ),
    ];
    let empty: Element[];
    do {
      place(0);
      empty = [];
      for (const block of proseBlocks) {
        if (block.classList.contains('is-laid-out')) continue;
        const { top, bottom } = block.getBoundingClientRect();
        if (top >= innerHeight + 100) break;
        if (bottom > 0 && top < innerHeight) empty.push(block);
      }
      for (const block of empty) block.classList.add('is-laid-out');
    } while (empty.length);
  }

  function glide(reach: number): void {
    const duration = 320 + (280 * Math.abs(reach)) / innerHeight;
    let start: number | undefined;
    const step = (now: number): void => {
      start ??= now;
      const progress = Math.min(1, (now - start) / duration);
      place(reach * (1 - progress) ** 4);
      glideFrame = progress < 1 ? requestAnimationFrame(step) : 0;
    };
    glideFrame = requestAnimationFrame(step);
  }

  // A near heading is scrolled to. On the way to a far one there would only be
  // empty blocks to see, so the view turns to it like a page.
  function goTo(heading: HTMLElement): void {
    release();
    const reach = offsetOf(heading);
    held = { heading, rest: 0, y: scrollY };
    if (
      Math.abs(reach) < innerHeight &&
      !matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      closeSheet();
      glide(reach);
      return;
    }
    // From the sheet the page changes in place while the sheet drops away.
    const kind = sheet?.open ? 'jump' : reach > 0 ? 'jump-down' : 'jump-up';
    changeView(kind, () => {
      finishCloseSheet();
      moveTo(heading);
    });
  }

  function releaseIfScrolled(): void {
    if (held?.goal === undefined || glideFrame) return;
    if (Math.abs(scrollY - held.y) < 2) return;
    const moved = Math.abs(offsetOf(held.heading) - held.rest) > 2;
    // Blocks taking their real height move it as well, and the browser scrolls
    // to make up for some of that. keepHeld puts those right after layout.
    const resized =
      Math.abs(article!.getBoundingClientRect().height - observedHeight) >= 1;
    if (moved && !resized) release();
    else held.y = scrollY;
  }

  function jumpTo(id: string, hash: string): void {
    const heading = document.getElementById(id);
    if (!heading) return;
    if (insetDirty) {
      scrollInset = readScrollInset();
      insetDirty = false;
    }
    // Before moving, so that Back returns to where the reader was.
    history.pushState(null, '', hash);
    goTo(heading);
    activateToc(id);
    scheduleReadingPosition();
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }

  let sheetClosing = false;
  let sheetCloseTimer = 0;

  function finishCloseSheet(): void {
    window.clearTimeout(sheetCloseTimer);
    sheetClosing = false;
    sheet?.classList.remove('is-closing');
    if (sheet?.open) sheet.close();
    document.documentElement.classList.remove('dialog-open');
  }

  function closeSheet(): void {
    if (!sheet?.open || sheetClosing) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      finishCloseSheet();
      return;
    }
    sheetClosing = true;
    sheet.classList.add('is-closing');
    const panel = sheet.querySelector<HTMLElement>('.toc-sheet-panel');
    if (!panel) {
      finishCloseSheet();
      return;
    }
    const onEnd = (event: TransitionEvent) => {
      if (event.target !== panel || event.propertyName !== 'transform') return;
      panel.removeEventListener('transitionend', onEnd);
      finishCloseSheet();
    };
    panel.addEventListener('transitionend', onEnd);
    sheetCloseTimer = window.setTimeout(() => {
      panel.removeEventListener('transitionend', onEnd);
      finishCloseSheet();
    }, 220);
  }

  function openSheet(): void {
    if (!sheet || sheet.open) return;
    populateSheet();
    window.clearTimeout(sheetCloseTimer);
    sheetClosing = false;
    sheet.classList.remove('is-closing');
    sheet.showModal();
    document.documentElement.classList.add('dialog-open');
    const current = sheetBody?.querySelector<HTMLElement>(
      '[aria-current="location"]',
    );
    if (current && sheetBody) {
      const boxRect = sheetBody.getBoundingClientRect();
      const itemRect = current.getBoundingClientRect();
      sheetBody.scrollTop +=
        itemRect.top - boxRect.top - (boxRect.height - itemRect.height) * 0.4;
    }
  }

  // Delegate TOC link clicks across sidebar, inline mobile, and drawer sheet.
  const handleTocLinkClick = (event: MouseEvent): void => {
    const link = (event.target as Element | null)?.closest<HTMLAnchorElement>(
      '[data-toc-link]',
    );
    if (!link) return;
    event.preventDefault();
    const details = link.closest('details');
    if (details) details.open = false;
    jumpTo(decodeURIComponent(link.hash.slice(1)), link.hash);
  };
  sidebar?.addEventListener('click', handleTocLinkClick);
  mobileToc?.addEventListener('click', handleTocLinkClick);
  sheetBody?.addEventListener('click', handleTocLinkClick);

  fab?.addEventListener('click', openSheet);
  sheet
    ?.querySelector('[data-toc-sheet-close]')
    ?.addEventListener('click', closeSheet);
  sheet?.addEventListener('click', (event) => {
    if (event.target === sheet) closeSheet();
  });
  sheet?.addEventListener('cancel', (event) => {
    event.preventDefault();
    closeSheet();
  });
  sheet?.addEventListener('close', () => {
    window.clearTimeout(sheetCloseTimer);
    sheetClosing = false;
    sheet.classList.remove('is-closing');
    document.documentElement.classList.remove('dialog-open');
  });

  scrollBox?.addEventListener(
    'scroll',
    () => applyScrollFades(readScrollFades()),
    { passive: true },
  );
  // Defer first layout read to the animation frame so script evaluation never blocks DCL.
  scheduleReadingPosition();
  if (document.fonts.status !== 'loaded') {
    void document.fonts.ready.then(() => {
      layoutDirty = true;
      scheduleReadingPosition();
    });
  }

  window.addEventListener(
    'scroll',
    () => {
      releaseIfScrolled();
      scheduleReadingPosition();
    },
    { passive: true },
  );
  for (const type of ['wheel', 'pointerdown', 'keydown'])
    window.addEventListener(type, release, { passive: true });
  // Back and Forward have a place of their own. Following a link in the text
  // fires this too, with the address of the heading it leads to.
  window.addEventListener('popstate', () => {
    if (held && decodeURIComponent(location.hash.slice(1)) !== held.heading.id)
      release();
  });
  window.addEventListener(
    'resize',
    () => {
      insetDirty = true;
      layoutDirty = true;
      scheduleReadingPosition();
    },
    { passive: true },
  );
  window.addEventListener('pageshow', (event) => {
    if (!event.persisted) return;
    layoutDirty = true;
    scheduleReadingPosition();
  });
  // Links in the text travel the same way. The browser still follows them, for
  // the address and for :target.
  article.addEventListener('click', (event) => {
    const link = (event.target as Element | null)?.closest<HTMLAnchorElement>(
      '.prose a[href^="#"]',
    );
    const target =
      link && document.getElementById(decodeURIComponent(link.hash.slice(1)));
    if (target) goTo(target);
  });
  // An address with a #section was scrolled to before the blocks above it had
  // their real height. A reload keeps the reader's own place instead.
  const [visit] = performance.getEntriesByType(
    'navigation',
  ) as PerformanceNavigationTiming[];
  if (visit?.type === 'navigate')
    requestAnimationFrame(() => {
      const addressed = article.querySelector<HTMLElement>('.prose :target');
      if (addressed) moveTo(addressed);
    });
  let observedHeight = -1;
  new ResizeObserver(([entry]) => {
    const nextHeight = entry?.contentRect.height ?? -1;
    if (observedHeight < 0) {
      observedHeight = nextHeight;
      return;
    }
    if (Math.abs(nextHeight - observedHeight) < 1) return;
    observedHeight = nextHeight;
    layoutDirty = true;
    keepHeld();
    scheduleReadingPosition();
  }).observe(article);
}
