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

export function initArticleToc(): void {
  const article = document.querySelector<HTMLElement>(
    'article[data-pagefind-body]',
  );
  const progress = document.querySelector<HTMLElement>(
    '.reading-progress span',
  );
  if (!article || !progress) return;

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

  const entries: TocEntry[] = [
    ...document.querySelectorAll<HTMLAnchorElement>('[data-toc-link]'),
  ].map((link) => ({
    link,
    id: decodeURIComponent(link.hash.slice(1)),
    sectionId:
      link.dataset.tocSection ?? decodeURIComponent(link.hash.slice(1)),
    inSidebar: Boolean(sidebar?.contains(link)),
  }));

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

  if (fabRing) {
    fabRing.style.strokeDasharray = `${RING_CIRCUMFERENCE}`;
    fabRing.style.strokeDashoffset = `${RING_CIRCUMFERENCE}`;
  }

  let scrollInset = readScrollInset();
  let activeId: string | undefined;
  let activeSectionId: string | undefined;
  let pendingFrame = false;
  let layoutDirty = true;
  let headerPassed = false;
  let footerVisible = false;

  function readScrollInset(): number {
    return parseFloat(
      getComputedStyle(document.documentElement).scrollPaddingTop,
    );
  }

  function measureChapters(): void {
    layoutDirty = false;
    if (!chapters.length) return;
    const articleRect = article!.getBoundingClientRect();
    const articleBottom = articleRect.bottom + scrollY;
    for (let i = 0; i < chapters.length; i++) {
      const element = document.getElementById(chapters[i].id);
      chapters[i].top = element
        ? element.getBoundingClientRect().top + scrollY
        : articleRect.top + scrollY;
    }
    let totalHeight = 0;
    for (let i = 0; i < chapters.length; i++) {
      const nextTop =
        i + 1 < chapters.length ? chapters[i + 1].top : articleBottom;
      chapters[i].bottom = Math.max(chapters[i].top + 120, nextTop);
      totalHeight += chapters[i].bottom - chapters[i].top;
    }
    for (const chapter of chapters) {
      if (!chapter.segment) continue;
      const weight = Math.max(
        0.04,
        (chapter.bottom - chapter.top) / Math.max(1, totalHeight),
      );
      chapter.segment.style.flexGrow = weight.toFixed(4);
    }
  }

  function updateScrollFades(): void {
    if (!scrollBox) return;
    const hasTop = scrollBox.scrollTop > 4;
    const hasBottom =
      scrollBox.scrollTop + scrollBox.clientHeight < scrollBox.scrollHeight - 4;
    scrollBox.classList.toggle('has-top-fade', hasTop);
    scrollBox.classList.toggle('has-bottom-fade', hasBottom);
  }

  function positionIndicator(
    targetLink: HTMLAnchorElement | undefined,
    chapterFraction: number,
  ): void {
    if (!list || !indicator || !targetLink) return;
    const listRect = list.getBoundingClientRect();
    const linkRect = targetLink.getBoundingClientRect();
    if (!linkRect.height) return;
    const y = linkRect.top - listRect.top;
    const h = Math.max(16, linkRect.height);
    indicator.style.transform = `translateY(${y.toFixed(1)}px)`;
    indicator.style.height = `${h.toFixed(1)}px`;
    indicator.style.opacity = '1';
    if (track) {
      const trailHeight = Math.max(0, y + h * chapterFraction);
      track.style.height = `${trailHeight.toFixed(1)}px`;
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

  function activateToc(currentId: string | undefined): void {
    if (currentId === activeId) return;
    activeId = currentId;

    const matched = entries.find((entry) => entry.id === currentId);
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

    for (const group of chapterGroups) {
      const gid = group.dataset.tocGroup!;
      const idx = chapterIndexById.get(gid) ?? 0;
      group.dataset.state =
        idx < activeSectionIdx
          ? 'read'
          : idx === activeSectionIdx
            ? 'active'
            : 'upcoming';
    }

    if (fabNum && fabTitle && currentId) {
      const chapter = chapters[activeSectionIdx];
      if (chapter) fabNum.textContent = chapter.num;
      fabTitle.textContent =
        headingTextById.get(currentId) ?? chapter?.text ?? '';
    }

    if (activeSidebarLink) {
      if (sectionChanged && sidebar?.dataset.tocAutofold === 'true') {
        // Re-measure indicator once the CSS accordion transition finishes.
        window.setTimeout(() => {
          positionIndicator(activeSidebarLink, 0.5);
          keepActiveInView(activeSidebarLink);
          updateScrollFades();
        }, 230);
      } else {
        keepActiveInView(activeSidebarLink);
      }
    }
  }

  function updateReadingPosition(): void {
    if (layoutDirty) measureChapters();

    const bounds = article!.getBoundingClientRect();
    const distance = Math.max(1, bounds.height - innerHeight + scrollInset);
    const fraction = Math.min(
      1,
      Math.max(0, (scrollInset - bounds.top) / distance),
    );
    progress!.style.transform = `scaleX(${fraction})`;

    if (headings.length) {
      let currentId = headings[0].id;
      for (const heading of headings) {
        if (heading.getBoundingClientRect().top <= scrollInset + 16)
          currentId = heading.id;
      }
      // A short final section cannot always reach the top of the viewport.
      if (bounds.bottom <= innerHeight) currentId = headings.at(-1)!.id;
      activateToc(currentId);

      const activeSectionIdx =
        activeSectionId !== undefined
          ? (chapterIndexById.get(activeSectionId) ?? 0)
          : 0;
      const pct = Math.round(fraction * 100);
      const numLabel = `${String(activeSectionIdx + 1).padStart(2, '0')}/${String(chapters.length).padStart(2, '0')} · ${pct}%`;
      if (telemetry) telemetry.textContent = numLabel;
      if (sheetTelemetry) sheetTelemetry.textContent = numLabel;
      if (fabPct) fabPct.textContent = `${pct}%`;
      if (fabRing) {
        fabRing.style.strokeDashoffset = `${(RING_CIRCUMFERENCE * (1 - fraction)).toFixed(2)}`;
      }

      sidebar?.classList.toggle('is-scrolled', scrollY > 320);
      if (mobileToc && fab && mobileToc.offsetParent !== null) {
        headerPassed = mobileToc.getBoundingClientRect().bottom < scrollInset;
        if (footer)
          footerVisible = footer.getBoundingClientRect().top < innerHeight;
        updateFabVisibility();
      }

      // Update proportional chapter minimap fills and live spine progress.
      const cursorY = scrollY + scrollInset + 16;
      let activeChapterProgress = 0;
      for (let i = 0; i < chapters.length; i++) {
        const chapter = chapters[i];
        let fill = 0;
        if (bounds.bottom <= innerHeight || i < activeSectionIdx) fill = 1;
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
        if (chapter.fill)
          chapter.fill.style.transform = `scaleX(${fill.toFixed(3)})`;
        if (chapter.segment) {
          chapter.segment.dataset.state =
            i < activeSectionIdx
              ? 'read'
              : i === activeSectionIdx
                ? 'active'
                : 'upcoming';
        }
      }

      const activeSidebarLink = entries.find(
        (entry) => entry.inSidebar && entry.id === activeId,
      )?.link;
      positionIndicator(activeSidebarLink, activeChapterProgress);
    }

    pendingFrame = false;
  }

  function scheduleReadingPosition(): void {
    if (pendingFrame) return;
    pendingFrame = true;
    requestAnimationFrame(updateReadingPosition);
  }

  function jumpTo(id: string, hash: string): void {
    const heading = document.getElementById(id);
    if (!heading) return;
    window.scrollTo({
      top: heading.getBoundingClientRect().top + scrollY - scrollInset,
      behavior: 'instant',
    });
    history.pushState(null, '', hash);
    activateToc(id);
    scheduleReadingPosition();
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }

  function closeSheet(): void {
    if (!sheet?.open) return;
    sheet.close();
    document.documentElement.classList.remove('dialog-open');
  }

  function openSheet(): void {
    if (!sheet || sheet.open) return;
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

  // Bind TOC links (sidebar, inline mobile, and drawer sheet).
  for (const { link, id } of entries) {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      const details = link.closest('details');
      if (details) details.open = false;
      closeSheet();
      jumpTo(id, link.hash);
    });
  }

  // Bind proportional chapter minimap segments (hover previews row, click jumps).
  for (const chapter of chapters) {
    if (!chapter.segment) continue;
    const group = sidebar?.querySelector<HTMLElement>(
      `[data-toc-group="${CSS.escape(chapter.id)}"]`,
    );
    chapter.segment.addEventListener('click', () => {
      jumpTo(chapter.id, `#${encodeURIComponent(chapter.id)}`);
    });
    chapter.segment.addEventListener('pointerenter', () => {
      group?.classList.add('is-peeked');
    });
    chapter.segment.addEventListener('pointerleave', () => {
      group?.classList.remove('is-peeked');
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
      const activeSidebarLink = entries.find(
        (entry) => entry.inSidebar && entry.id === activeId,
      )?.link;
      positionIndicator(activeSidebarLink, 0.5);
      updateScrollFades();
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
  sheet?.addEventListener('close', () => {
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
  updateReadingPosition();
  updateScrollFades();

  window.addEventListener('scroll', scheduleReadingPosition, { passive: true });
  window.addEventListener('resize', () => {
    scrollInset = readScrollInset();
    layoutDirty = true;
    scheduleReadingPosition();
    updateScrollFades();
  });
  window.addEventListener('pageshow', () => {
    layoutDirty = true;
    scheduleReadingPosition();
  });
  new ResizeObserver(() => {
    layoutDirty = true;
    scheduleReadingPosition();
    updateScrollFades();
  }).observe(article);
}
