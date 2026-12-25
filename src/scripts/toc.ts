import { changeView } from './change-view';

// Editorial reading ruler, vernier chapter spine, proportional chapter minimap,
// and mobile floating bookmark drawer.

const RING_CIRCUMFERENCE = 2 * Math.PI * 7.5;

interface TocEntry {
  link: HTMLAnchorElement;
  id: string;
  sectionId: string;
  inSidebar: boolean;
}

interface ChapterSpan {
  id: string;
  num: string;
  text: string;
  top: number;
  bottom: number;
  segment: HTMLButtonElement | null;
  fill: HTMLElement | null;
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
  const list = sidebar?.querySelector<HTMLElement>('[data-toc-list]');
  const track = sidebar?.querySelector<HTMLElement>('[data-toc-track]');
  const indicator = sidebar?.querySelector<HTMLElement>('[data-toc-indicator]');
  const telemetry = sidebar?.querySelector<HTMLElement>('[data-toc-telemetry]');
  const toggleAll = sidebar?.querySelector<HTMLButtonElement>(
    '[data-toc-toggle-all]',
  );

  const mobileToc =
    document.querySelector<HTMLDetailsElement>('[data-mobile-toc]');
  const fab = document.querySelector<HTMLButtonElement>('[data-toc-fab]');
  const fabRing = fab?.querySelector<SVGCircleElement>('[data-toc-fab-ring]');
  const fabNum = fab?.querySelector<HTMLElement>('[data-toc-fab-num]');
  const fabTitle = fab?.querySelector<HTMLElement>('[data-toc-fab-title]');
  const fabPct = fab?.querySelector<HTMLElement>('[data-toc-fab-pct]');
  const sheet = document.querySelector<HTMLDialogElement>('[data-toc-sheet]');
  const sheetBody = sheet?.querySelector<HTMLElement>('[data-toc-sheet-body]');
  const sheetTelemetry = sheet?.querySelector<HTMLElement>(
    '[data-toc-sheet-telemetry]',
  );
  const footer = document.querySelector<HTMLElement>('.post-footer');

  const toEntry = (link: HTMLAnchorElement, inSidebar: boolean): TocEntry => ({
    link,
    id: decodeURIComponent(link.hash.slice(1)),
    sectionId:
      link.dataset.tocSection ?? decodeURIComponent(link.hash.slice(1)),
    inSidebar,
  });

  const entries: TocEntry[] = [
    ...document.querySelectorAll<HTMLAnchorElement>('[data-toc-link]'),
  ].map((link) => toEntry(link, Boolean(sidebar?.contains(link))));

  const headingIds = [...new Set(entries.map(({ id }) => id))];
  const headings = headingIds
    .map((id) => document.getElementById(id))
    .filter((el): el is HTMLElement => el !== null);
  const headingTextById = new Map(
    entries.map(({ id, link }) => [id, link.textContent?.trim() ?? '']),
  );

  const chapterGroups = [
    ...document.querySelectorAll<HTMLElement>('[data-toc-group]'),
  ];
  const sidebarGroups = sidebar
    ? [...sidebar.querySelectorAll<HTMLElement>('[data-toc-group]')]
    : [];
  const chapters: ChapterSpan[] = sidebarGroups.map((group, index) => {
    const id = group.dataset.tocGroup!;
    const segment =
      sidebar?.querySelector<HTMLButtonElement>(
        `[data-toc-seg="${CSS.escape(id)}"]`,
      ) ?? null;
    return {
      id,
      num: String(index + 1).padStart(2, '0'),
      text: headingTextById.get(id) ?? '',
      top: 0,
      bottom: 1,
      segment,
      fill: segment?.querySelector<HTMLElement>('.toc-seg-fill') ?? null,
    };
  });
  const chapterIndexById = new Map(
    chapters.map((chapter, index) => [chapter.id, index]),
  );
  const sidebarLinkById = new Map<string, HTMLAnchorElement>();
  const entryById = new Map<string, TocEntry>();
  for (const entry of entries) {
    if (!entryById.has(entry.id)) entryById.set(entry.id, entry);
    if (entry.inSidebar) sidebarLinkById.set(entry.id, entry.link);
  }
  const headingTops = new Float64Array(headings.length);
  const sidebarMetrics = new Map<string, { y: number; h: number }>();

  if (fabRing) {
    fabRing.style.strokeDasharray = `${RING_CIRCUMFERENCE}`;
    fabRing.style.strokeDashoffset = `${RING_CIRCUMFERENCE}`;
  }

  let scrollInset = 84;
  let insetDirty = true;
  let articleTop = 0;
  let articleHeight = 1;
  let articleBottom = 1;
  let trackHeight = 1;
  let mobileTocBottom = -1;
  let footerTop = Infinity;
  // The heading the reader asked for. It stays highlighted and in place until
  // they scroll away from it.
  let held:
    | { heading: HTMLElement; goal?: number; rest: number; y: number }
    | undefined;
  let glideFrame = 0;
  let keepInViewFrame = 0;
  let activeId: string | undefined;
  let activeSectionId: string | undefined;
  let pendingFrame = false;
  let layoutDirty = true;
  let sidebarDirty = true;
  let sidebarVisible = false;
  let fabVisible = false;
  let proseBlocks: Element[] | undefined;
  let headerPassed = false;
  let footerVisible = false;
  let sheetPopulated = false;
  let lastTelemetry = '';
  let lastFabPct = '';
  let lastFabDash = '';
  let lastSidebarScrolled: boolean | undefined;
  let lastIndicatorId: string | undefined;
  let lastTrailScale = '';
  const lastChapterFills = new Array<string>(chapters.length).fill('');
  const lastSegmentStates = new Array<string>(chapters.length).fill('');
  const lastFlexWeights = new Array<string>(chapters.length).fill('');
  let firstMeasure = onFirstMeasure;

  function readScrollInset(): number {
    const parsed = parseFloat(
      getComputedStyle(document.documentElement).scrollPaddingTop,
    );
    return Number.isFinite(parsed) ? parsed : 84;
  }

  function readSidebarMetrics(): void {
    sidebarMetrics.clear();
    if (!list) return;
    const listRect = list.getBoundingClientRect();
    trackHeight = Math.max(1, listRect.height - 12);
    for (const [id, link] of sidebarLinkById) {
      const rect = link.getBoundingClientRect();
      if (rect.height) {
        sidebarMetrics.set(id, {
          y: rect.top - listRect.top,
          h: Math.max(16, rect.height),
        });
      }
    }
    lastIndicatorId = undefined;
    lastTrailScale = '';
  }

  function updateScrollFades(): void {
    if (!scrollBox) return;
    const hasTop = scrollBox.scrollTop > 4;
    const hasBottom =
      scrollBox.scrollTop + scrollBox.clientHeight < scrollBox.scrollHeight - 4;
    scrollBox.classList.toggle('has-top-fade', hasTop);
    scrollBox.classList.toggle('has-bottom-fade', hasBottom);
  }

  function syncFabHeading(): void {
    if (!fabNum || !fabTitle || !activeId) return;
    const activeSectionIdx =
      activeSectionId !== undefined
        ? (chapterIndexById.get(activeSectionId) ?? 0)
        : 0;
    const chapter = chapters[activeSectionIdx];
    if (chapter) fabNum.textContent = chapter.num;
    fabTitle.textContent = headingTextById.get(activeId) ?? chapter?.text ?? '';
  }

  // Strictly separate layout reads from style writes so a single layout pass suffices.
  function measureChapters(): void {
    layoutDirty = false;
    if (insetDirty) {
      scrollInset = readScrollInset();
      insetDirty = false;
    }

    const articleRect = article!.getBoundingClientRect();
    articleTop = articleRect.top + scrollY;
    articleHeight = articleRect.height;
    articleBottom = articleRect.bottom + scrollY;

    const topById = new Map<string, number>();
    for (let i = 0; i < headings.length; i++) {
      const top = headings[i].getBoundingClientRect().top + scrollY;
      headingTops[i] = top;
      topById.set(headings[i].id, top);
    }

    mobileTocBottom =
      mobileToc && mobileToc.offsetParent !== null
        ? mobileToc.getBoundingClientRect().bottom + scrollY
        : -1;
    footerTop = footer
      ? footer.getBoundingClientRect().top + scrollY
      : Infinity;

    const nextSidebarVisible = Boolean(
      sidebar && sidebar.offsetParent !== null,
    );
    const nextFabVisible = mobileTocBottom >= 0 && Boolean(fab);
    if (nextSidebarVisible && (sidebarDirty || !sidebarVisible)) {
      readSidebarMetrics();
      sidebarDirty = false;
    }

    const hasTopFade =
      nextSidebarVisible && scrollBox ? scrollBox.scrollTop > 4 : false;
    const hasBottomFade =
      nextSidebarVisible && scrollBox
        ? scrollBox.scrollTop + scrollBox.clientHeight <
          scrollBox.scrollHeight - 4
        : false;

    const commitFirst = firstMeasure?.();
    firstMeasure = undefined;

    const sidebarBecameVisible = nextSidebarVisible && !sidebarVisible;
    const fabBecameVisible = nextFabVisible && !fabVisible;
    sidebarVisible = nextSidebarVisible;
    fabVisible = nextFabVisible;

    // Write phase after all geometry reads finish.
    if (sidebarBecameVisible) lastTelemetry = '';
    if (fabBecameVisible) {
      lastFabPct = '';
      lastFabDash = '';
      syncFabHeading();
    }

    if (chapters.length) {
      for (let i = 0; i < chapters.length; i++) {
        chapters[i].top = topById.get(chapters[i].id) ?? articleTop;
      }
      let totalHeight = 0;
      for (let i = 0; i < chapters.length; i++) {
        const nextTop =
          i + 1 < chapters.length ? chapters[i + 1].top : articleBottom;
        chapters[i].bottom = Math.max(chapters[i].top + 120, nextTop);
        totalHeight += chapters[i].bottom - chapters[i].top;
      }
      if (sidebarVisible) {
        for (let i = 0; i < chapters.length; i++) {
          const chapter = chapters[i];
          if (!chapter.segment) continue;
          const weight = Math.max(
            0.04,
            (chapter.bottom - chapter.top) / Math.max(1, totalHeight),
          ).toFixed(2);
          if (weight !== lastFlexWeights[i]) {
            lastFlexWeights[i] = weight;
            chapter.segment.style.flexGrow = weight;
          }
        }
      }
    }

    if (sidebarVisible && scrollBox) {
      scrollBox.classList.toggle('has-top-fade', hasTopFade);
      scrollBox.classList.toggle('has-bottom-fade', hasBottomFade);
    }

    commitFirst?.();
  }

  function positionIndicator(
    targetId: string | undefined,
    chapterFraction: number,
  ): void {
    if (!indicator || !targetId) return;
    const metrics = sidebarMetrics.get(targetId);
    if (!metrics) return;
    if (lastIndicatorId !== targetId) {
      lastIndicatorId = targetId;
      indicator.style.transform = `translateY(${metrics.y.toFixed(1)}px)`;
      indicator.style.height = `${metrics.h.toFixed(1)}px`;
      indicator.style.opacity = '1';
    }
    if (track) {
      const ratio = Math.min(
        1,
        Math.max(
          0,
          (metrics.y + metrics.h * chapterFraction - 6) / trackHeight,
        ),
      );
      const scale = ratio.toFixed(4);
      if (scale !== lastTrailScale) {
        lastTrailScale = scale;
        track.style.transform = `scaleY(${scale})`;
      }
    }
  }

  function keepActiveInView(targetLink: HTMLAnchorElement): void {
    if (!scrollBox || scrollBox.scrollHeight <= scrollBox.clientHeight + 2)
      return;
    const boxRect = scrollBox.getBoundingClientRect();
    const linkRect = targetLink.getBoundingClientRect();
    const margin = 48;
    if (
      linkRect.top < boxRect.top + margin ||
      linkRect.bottom > boxRect.bottom - margin
    ) {
      const targetTop =
        scrollBox.scrollTop +
        (linkRect.top - boxRect.top) -
        (boxRect.height - linkRect.height) * 0.42;
      scrollBox.scrollTo({
        top: Math.max(0, targetTop),
        behavior: matchMedia('(prefers-reduced-motion: reduce)').matches
          ? 'instant'
          : 'smooth',
      });
    }
  }

  function updateFabVisibility(): void {
    if (!fab) return;
    const show = headerPassed && !footerVisible;
    fab.classList.toggle('is-visible', show);
    fab.setAttribute('aria-hidden', String(!show));
    fab.tabIndex = show ? 0 : -1;
  }

  function syncGroupStates(
    groups: Iterable<HTMLElement>,
    activeSectionIdx: number,
  ): void {
    for (const group of groups) {
      const gid = group.dataset.tocGroup!;
      const idx = chapterIndexById.get(gid) ?? 0;
      const nextState =
        idx < activeSectionIdx
          ? 'read'
          : idx === activeSectionIdx
            ? 'active'
            : 'upcoming';
      if (group.dataset.state !== nextState) group.dataset.state = nextState;
    }
  }

  function populateSheet(): void {
    if (sheetPopulated || !sheetBody || !mobileToc) return;
    const source = mobileToc.querySelector('.mobile-toc-list');
    if (!source) return;
    sheetPopulated = true;
    const clone = source.cloneNode(true) as HTMLElement;
    sheetBody.replaceChildren(clone);

    const activeSectionIdx =
      activeSectionId !== undefined
        ? (chapterIndexById.get(activeSectionId) ?? 0)
        : 0;
    const clonedGroups = [
      ...clone.querySelectorAll<HTMLElement>('[data-toc-group]'),
    ];
    syncGroupStates(clonedGroups, activeSectionIdx);
    chapterGroups.push(...clonedGroups);

    for (const link of clone.querySelectorAll<HTMLAnchorElement>(
      '[data-toc-link]',
    )) {
      const entry = toEntry(link, false);
      if (entry.id === activeId) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
      entries.push(entry);
    }
  }

  function activateToc(currentId: string | undefined): void {
    if (currentId === activeId) return;
    activeId = currentId;

    const matched = currentId ? entryById.get(currentId) : undefined;
    const nextSectionId = matched?.sectionId ?? chapters[0]?.id;
    const sectionChanged = nextSectionId !== activeSectionId;
    activeSectionId = nextSectionId;
    const activeSectionIdx =
      nextSectionId !== undefined
        ? (chapterIndexById.get(nextSectionId) ?? 0)
        : 0;

    let activeSidebarLink: HTMLAnchorElement | undefined;
    for (const entry of entries) {
      const isCurrent = entry.id === currentId;
      if (isCurrent) {
        entry.link.setAttribute('aria-current', 'location');
        if (entry.inSidebar) activeSidebarLink = entry.link;
      } else {
        entry.link.removeAttribute('aria-current');
      }
    }

    syncGroupStates(chapterGroups, activeSectionIdx);

    if (fabVisible) syncFabHeading();

    if (activeSidebarLink && sidebarVisible) {
      if (sectionChanged && sidebar?.dataset.tocAutofold === 'true') {
        // Re-measure indicator once the CSS accordion transition finishes.
        window.setTimeout(() => {
          readSidebarMetrics();
          const hasTop = scrollBox ? scrollBox.scrollTop > 4 : false;
          const hasBottom = scrollBox
            ? scrollBox.scrollTop + scrollBox.clientHeight <
              scrollBox.scrollHeight - 4
            : false;
          keepActiveInView(activeSidebarLink);
          positionIndicator(activeId, 0.5);
          if (scrollBox) {
            scrollBox.classList.toggle('has-top-fade', hasTop);
            scrollBox.classList.toggle('has-bottom-fade', hasBottom);
          }
        }, 230);
      } else {
        // Defer scrollBox measurement to the next frame so it never forces
        // a synchronous reflow right after aria-current / dataset writes.
        cancelAnimationFrame(keepInViewFrame);
        keepInViewFrame = requestAnimationFrame(() => {
          keepInViewFrame = 0;
          keepActiveInView(activeSidebarLink);
        });
      }
    }
  }

  function updateReadingPosition(): void {
    if (layoutDirty) measureChapters();

    const y = scrollY;
    const distance = Math.max(1, articleHeight - innerHeight + scrollInset);
    const fraction = Math.min(
      1,
      Math.max(0, (y - articleTop + scrollInset) / distance),
    );
    progress!.style.transform = `scaleX(${fraction})`;

    if (headings.length) {
      const cursorY = y + scrollInset + 16;
      const reachedEnd = articleBottom - y <= innerHeight;
      let currentId = headings[0].id;
      if (held && entryById.has(held.heading.id)) {
        currentId = held.heading.id;
      } else if (reachedEnd) {
        currentId = headings.at(-1)!.id;
      } else {
        for (let i = 0; i < headings.length; i++) {
          if (headingTops[i] <= cursorY) currentId = headings[i].id;
          else break;
        }
      }
      activateToc(currentId);

      const activeSectionIdx =
        activeSectionId !== undefined
          ? (chapterIndexById.get(activeSectionId) ?? 0)
          : 0;
      const pct = Math.round(fraction * 100);
      const numLabel = `${String(activeSectionIdx + 1).padStart(2, '0')}/${String(chapters.length).padStart(2, '0')} · ${pct}%`;
      if (numLabel !== lastTelemetry) {
        lastTelemetry = numLabel;
        if (sidebarVisible && telemetry) telemetry.textContent = numLabel;
        if (sheet?.open && sheetTelemetry)
          sheetTelemetry.textContent = numLabel;
      }

      if (fabVisible) {
        const fabPctLabel = `${pct}%`;
        if (fabPct && fabPctLabel !== lastFabPct) {
          lastFabPct = fabPctLabel;
          fabPct.textContent = fabPctLabel;
        }
        if (fabRing) {
          const dash = (RING_CIRCUMFERENCE * (1 - fraction)).toFixed(2);
          if (dash !== lastFabDash) {
            lastFabDash = dash;
            fabRing.style.strokeDashoffset = dash;
          }
        }
        headerPassed = y > mobileTocBottom - scrollInset;
        footerVisible = y + innerHeight > footerTop;
        updateFabVisibility();
      }

      if (sidebarVisible) {
        const isScrolled = y > 320;
        if (sidebar && isScrolled !== lastSidebarScrolled) {
          lastSidebarScrolled = isScrolled;
          sidebar.classList.toggle('is-scrolled', isScrolled);
        }

        // Update proportional chapter minimap fills and live spine progress.
        let activeChapterProgress = 0;
        for (let i = 0; i < chapters.length; i++) {
          const chapter = chapters[i];
          let fill = 0;
          if (reachedEnd || i < activeSectionIdx) fill = 1;
          else if (i === activeSectionIdx) {
            fill = Math.min(
              1,
              Math.max(
                0.08,
                (cursorY - chapter.top) / (chapter.bottom - chapter.top),
              ),
            );
            activeChapterProgress = fill;
          }
          const fillValue = fill.toFixed(3);
          if (chapter.fill && fillValue !== lastChapterFills[i]) {
            lastChapterFills[i] = fillValue;
            chapter.fill.style.transform = `scaleX(${fillValue})`;
          }
          const segState =
            i < activeSectionIdx
              ? 'read'
              : i === activeSectionIdx
                ? 'active'
                : 'upcoming';
          if (chapter.segment && segState !== lastSegmentStates[i]) {
            lastSegmentStates[i] = segState;
            chapter.segment.dataset.state = segState;
          }
        }

        positionIndicator(activeId, activeChapterProgress);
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
    proseBlocks ??= [...article!.querySelectorAll('.prose > *')];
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
    if (sheetTelemetry && lastTelemetry)
      sheetTelemetry.textContent = lastTelemetry;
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

  // Delegate proportional chapter minimap interactions.
  const tocMap = sidebar?.querySelector<HTMLElement>('[data-toc-map]');
  if (tocMap && sidebar) {
    const groupById = new Map(
      sidebarGroups.map((group) => [group.dataset.tocGroup!, group]),
    );
    let peekedGroup: HTMLElement | undefined;
    tocMap.addEventListener('click', (event) => {
      const seg = (event.target as Element | null)?.closest<HTMLButtonElement>(
        '[data-toc-seg]',
      );
      const id = seg?.dataset.tocSeg;
      if (id) jumpTo(id, `#${encodeURIComponent(id)}`);
    });
    tocMap.addEventListener('pointerover', (event) => {
      const seg = (event.target as Element | null)?.closest<HTMLButtonElement>(
        '[data-toc-seg]',
      );
      const next = seg?.dataset.tocSeg
        ? groupById.get(seg.dataset.tocSeg)
        : undefined;
      if (next === peekedGroup) return;
      peekedGroup?.classList.remove('is-peeked');
      peekedGroup = next;
      peekedGroup?.classList.add('is-peeked');
    });
    tocMap.addEventListener('pointerleave', () => {
      peekedGroup?.classList.remove('is-peeked');
      peekedGroup = undefined;
    });
  }

  // Expand / collapse all nested H3 branches on long articles.
  toggleAll?.addEventListener('click', () => {
    const expanded = sidebar?.dataset.tocExpanded === 'true';
    if (!sidebar) return;
    sidebar.dataset.tocExpanded = expanded ? 'false' : 'true';
    toggleAll.setAttribute('aria-pressed', String(!expanded));
    toggleAll.textContent = expanded ? '展开全部' : '仅看当前';
    window.setTimeout(() => {
      readSidebarMetrics();
      const hasTop = scrollBox ? scrollBox.scrollTop > 4 : false;
      const hasBottom = scrollBox
        ? scrollBox.scrollTop + scrollBox.clientHeight <
          scrollBox.scrollHeight - 4
        : false;
      positionIndicator(activeId, 0.5);
      if (scrollBox) {
        scrollBox.classList.toggle('has-top-fade', hasTop);
        scrollBox.classList.toggle('has-bottom-fade', hasBottom);
      }
    }, 230);
  });

  // Mobile floating bookmark pill + bottom sheet drawer.
  fab?.addEventListener('click', openSheet);
  sheet
    ?.querySelector('[data-toc-sheet-close]')
    ?.addEventListener('click', closeSheet);
  sheet
    ?.querySelector('[data-toc-sheet-top]')
    ?.addEventListener('click', () => closeSheet());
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

  if (mobileToc && fab) {
    new IntersectionObserver(
      ([entry]) => {
        headerPassed =
          !entry.isIntersecting && entry.boundingClientRect.top < 0;
        updateFabVisibility();
      },
      { threshold: 0 },
    ).observe(mobileToc);
  }
  if (footer && fab) {
    new IntersectionObserver(
      ([entry]) => {
        footerVisible = entry.isIntersecting;
        updateFabVisibility();
      },
      { threshold: 0 },
    ).observe(footer);
  }

  scrollBox?.addEventListener('scroll', updateScrollFades, { passive: true });
  // Defer first layout read to the animation frame so script evaluation never blocks DCL.
  scheduleReadingPosition();
  if (document.fonts.status !== 'loaded') {
    void document.fonts.ready.then(() => {
      layoutDirty = true;
      sidebarDirty = true;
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
      sidebarDirty = true;
      scheduleReadingPosition();
    },
    { passive: true },
  );
  window.addEventListener('pageshow', (event) => {
    if (!event.persisted) return;
    layoutDirty = true;
    sidebarDirty = true;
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
