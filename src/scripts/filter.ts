export function normalizeQuery(value: string): string {
  return value.normalize('NFKC').toLocaleLowerCase('zh-CN').trim();
}

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

// Applies a change that moves items, then lets each one travel from where it
// was. Rects include a transform still under way, so typing on never jumps.
function moveItems(
  prevShown: HTMLElement[],
  animated: Set<HTMLElement>,
  change: () => HTMLElement[],
): HTMLElement[] {
  if (reducedMotion.matches) return change();
  const onScreen = (rect: DOMRect) => rect.bottom > 0 && rect.top < innerHeight;
  const before = new Map<HTMLElement, DOMRect>();
  for (const item of prevShown) before.set(item, item.getBoundingClientRect());
  const shown = change();
  for (const item of animated) {
    for (const animation of item.getAnimations()) animation.cancel();
  }
  animated.clear();
  const after = shown.map((item) => item.getBoundingClientRect());
  shown.forEach((item, index) => {
    const from = before.get(item);
    const to = after[index];
    if (!onScreen(to) && !(from && onScreen(from))) return;
    const x = from ? from.left - to.left : 0;
    const y = from ? from.top - to.top : 0;
    if (from && !x && !y) return;
    animated.add(item);
    item.animate(
      from
        ? [{ transform: `translate(${x}px, ${y}px)` }, { transform: 'none' }]
        : [{ opacity: 0, transform: 'scale(0.92)' }, { opacity: 1 }],
      { duration: 380, easing: 'cubic-bezier(0.32, 0.72, 0, 1)' },
    );
  });
  return shown;
}

interface GroupFilterOptions {
  input: HTMLInputElement;
  groups: HTMLElement[];
  itemSelector: string;
  searchKey: string;
  empty: HTMLElement;
  clear?: HTMLButtonElement;
  cleanQuery?: (query: string) => string;
  onUpdate: (query: string, shown: number) => void;
}

// Filters grouped lists in place, hiding groups whose items are all hidden.
export function bindGroupFilter({
  input,
  groups,
  itemSelector,
  searchKey,
  empty,
  clear,
  cleanQuery = (query) => query,
  onUpdate,
}: GroupFilterOptions): void {
  const sections = groups.map((group) => ({
    group,
    heading: group.firstElementChild as HTMLElement,
    items: [...group.querySelectorAll<HTMLElement>(itemSelector)].map(
      (element) => ({
        element,
        text: normalizeQuery(element.dataset[searchKey]!),
      }),
    ),
  }));

  const animated = new Set<HTMLElement>();
  let visibleMovers: HTMLElement[] = [];

  function filter(): HTMLElement[] {
    const query = cleanQuery(normalizeQuery(input.value));
    let shown = 0;
    const nextVisible: HTMLElement[] = [];
    for (const { group, heading, items } of sections) {
      let visible = 0;
      const start = nextVisible.length;
      for (const item of items) {
        const hide = !item.text.includes(query);
        item.element.hidden = hide;
        if (!hide) {
          visible += 1;
          nextVisible.push(item.element);
        }
      }
      group.hidden = visible === 0;
      if (visible > 0) nextVisible.splice(start, 0, heading);
      shown += visible;
    }
    empty.hidden = shown > 0;
    onUpdate(query, shown);
    return nextVisible;
  }

  function apply(): void {
    visibleMovers = moveItems(visibleMovers, animated, filter);
  }

  function reset(focus: boolean): void {
    input.value = '';
    apply();
    if (focus) input.focus();
  }

  input.addEventListener('input', apply);
  clear?.addEventListener('click', () => reset(true));
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && input.value) reset(Boolean(clear));
  });
  // A reload or back navigation can restore a previous query into the input.
  visibleMovers = filter();
}
