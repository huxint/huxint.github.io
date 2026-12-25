export function normalizeQuery(value: string): string {
  return value.normalize('NFKC').toLocaleLowerCase('zh-CN').trim();
}

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

// Applies a change that moves items, then lets each one travel from where it
// was. Rects include a transform still under way, so typing on never jumps.
function moveItems(items: HTMLElement[], change: () => void): void {
  if (reducedMotion.matches) return change();
  const before = new Map(
    items
      .filter((item) => item.offsetParent)
      .map((item) => [item, item.getBoundingClientRect()]),
  );
  change();
  const shown = items.filter((item) => item.offsetParent);
  for (const item of shown)
    for (const animation of item.getAnimations()) animation.cancel();
  const after = shown.map((item) => item.getBoundingClientRect());
  const onScreen = (rect: DOMRect) => rect.bottom > 0 && rect.top < innerHeight;
  shown.forEach((item, index) => {
    const from = before.get(item);
    const to = after[index];
    if (!onScreen(to) && !(from && onScreen(from))) return;
    const x = from ? from.left - to.left : 0;
    const y = from ? from.top - to.top : 0;
    if (from && !x && !y) return;
    item.animate(
      from
        ? [{ transform: `translate(${x}px, ${y}px)` }, { transform: 'none' }]
        : [{ opacity: 0, transform: 'scale(0.92)' }, { opacity: 1 }],
      { duration: 380, easing: 'cubic-bezier(0.32, 0.72, 0, 1)' },
    );
  });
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
    items: [...group.querySelectorAll<HTMLElement>(itemSelector)].map(
      (element) => ({
        element,
        text: normalizeQuery(element.dataset[searchKey]!),
      }),
    ),
  }));

  // Each group opens with its label, which travels like the items do.
  const movers = sections.flatMap(({ group, items }) => [
    group.firstElementChild as HTMLElement,
    ...items.map(({ element }) => element),
  ]);

  function filter(): void {
    const query = cleanQuery(normalizeQuery(input.value));
    let shown = 0;
    for (const { group, items } of sections) {
      let visible = 0;
      for (const item of items) {
        item.element.hidden = !item.text.includes(query);
        if (!item.element.hidden) visible += 1;
      }
      group.hidden = visible === 0;
      shown += visible;
    }
    empty.hidden = shown > 0;
    onUpdate(query, shown);
  }

  function apply(): void {
    moveItems(movers, filter);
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
  filter();
}
