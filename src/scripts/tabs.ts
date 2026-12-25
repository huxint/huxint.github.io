/*
 * Tab groups written as consecutive `> [!TAB] 名字` quotes. Choosing a label
 * switches every group on the page that has the same label, and the choice is
 * remembered, so a reader who picks Python keeps seeing Python.
 */
const STORAGE_KEY = 'tabs';
const groups = [...document.querySelectorAll<HTMLElement>('.prose .tabs')];
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

function tabsOf(group: HTMLElement): HTMLButtonElement[] {
  return [
    ...group.querySelectorAll<HTMLButtonElement>(
      ':scope > .tabs-list > [role="tab"]',
    ),
  ];
}

function positionIndicator(
  group: HTMLElement,
  chosen: HTMLButtonElement,
  animate: boolean,
): void {
  const list = group.querySelector<HTMLElement>(':scope > .tabs-list');
  if (!list || !chosen.offsetWidth) return;
  const nextX = `${chosen.offsetLeft}px`;
  const nextW = `${chosen.offsetWidth}px`;
  if (
    !animate &&
    list.style.getPropertyValue('--tab-x') === nextX &&
    list.style.getPropertyValue('--tab-w') === nextW
  )
    return;
  if (animate) list.setAttribute('data-tabs-animated', '');
  else list.removeAttribute('data-tabs-animated');
  list.style.setProperty('--tab-x', nextX);
  list.style.setProperty('--tab-w', nextW);
  list.setAttribute('data-tabs-ready', '');
}

function syncAllIndicators(): void {
  const updates: { list: HTMLElement; nextX: string; nextW: string }[] = [];
  for (const group of groups) {
    const active = tabsOf(group).find(
      (tab) => tab.getAttribute('aria-selected') === 'true',
    );
    if (!active) continue;
    const list = group.querySelector<HTMLElement>(':scope > .tabs-list');
    if (!list || !active.offsetWidth) continue;
    const nextX = `${active.offsetLeft}px`;
    const nextW = `${active.offsetWidth}px`;
    if (
      list.style.getPropertyValue('--tab-x') === nextX &&
      list.style.getPropertyValue('--tab-w') === nextW
    )
      continue;
    updates.push({ list, nextX, nextW });
  }
  for (const { list, nextX, nextW } of updates) {
    list.removeAttribute('data-tabs-animated');
    list.style.setProperty('--tab-x', nextX);
    list.style.setProperty('--tab-w', nextW);
    list.setAttribute('data-tabs-ready', '');
  }
}

function select(
  group: HTMLElement,
  chosen: HTMLButtonElement,
  animate: boolean,
): boolean {
  if (chosen.getAttribute('aria-selected') === 'true') return false;
  for (const tab of tabsOf(group)) {
    const selected = tab === chosen;
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
    const panel = document.getElementById(tab.getAttribute('aria-controls')!)!;
    panel.hidden = !selected;
    if (selected && animate && !reducedMotion.matches) {
      panel.classList.remove('is-entering');
      void panel.offsetWidth;
      panel.classList.add('is-entering');
      panel.addEventListener(
        'animationend',
        () => panel.classList.remove('is-entering'),
        { once: true },
      );
    } else {
      panel.classList.remove('is-entering');
    }
  }
  positionIndicator(group, chosen, animate && !reducedMotion.matches);
  return true;
}

function label(tab: HTMLElement): string {
  return tab.textContent!.trim();
}

function choose(name: string, origin?: HTMLElement, notify = true): boolean {
  // Keep the clicked tab where it is while groups above it change height.
  const top = origin?.getBoundingClientRect().top;
  let changed = false;
  for (const group of groups) {
    const match = tabsOf(group).find((tab) => label(tab) === name);
    if (match && select(group, match, notify)) changed = true;
  }
  if (origin && top !== undefined)
    scrollBy({
      top: origin.getBoundingClientRect().top - top,
      behavior: 'instant',
    });
  // Formulas and diagrams inside a panel were measured while it was hidden.
  if (notify && changed) dispatchEvent(new Event('resize'));
  return changed;
}

function remembered(): string[] {
  try {
    const names = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
    return Array.isArray(names) ? names : [];
  } catch {
    return [];
  }
}

function remember(name: string): void {
  const names = [name, ...remembered().filter((other) => other !== name)];
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(names.slice(0, 12)));
  } catch {
    // Private windows may refuse storage; the choice then lasts for this page.
  }
}

for (const group of groups) {
  const tabs = tabsOf(group);
  for (const tab of tabs)
    document.getElementById(tab.getAttribute('aria-controls')!)!.dataset.label =
      label(tab);
  group.addEventListener('click', (event) => {
    const tab = (event.target as HTMLElement).closest<HTMLButtonElement>(
      '[role="tab"]',
    );
    if (!tab || tab.parentElement!.parentElement !== group) return;
    choose(label(tab), tab);
    remember(label(tab));
  });
  group
    .querySelector(':scope > .tabs-list')!
    .addEventListener('keydown', (event) => {
      const key = (event as KeyboardEvent).key;
      const current = tabs.indexOf(document.activeElement as HTMLButtonElement);
      const next =
        key === 'ArrowRight'
          ? (current + 1) % tabs.length
          : key === 'ArrowLeft'
            ? (current - 1 + tabs.length) % tabs.length
            : key === 'Home'
              ? 0
              : key === 'End'
                ? tabs.length - 1
                : -1;
      if (current < 0 || next < 0) return;
      event.preventDefault();
      tabs[next].focus();
      tabs[next].click();
    });
}

// Oldest first, so the most recent choice wins where two apply to one group.
if (groups.length) {
  let restored = false;
  for (const name of remembered().reverse()) {
    if (choose(name, undefined, false)) restored = true;
  }
  syncAllIndicators();
  void document.fonts.ready.then(syncAllIndicators);
  window.addEventListener('resize', syncAllIndicators, { passive: true });
  if (restored) dispatchEvent(new Event('resize'));
}
