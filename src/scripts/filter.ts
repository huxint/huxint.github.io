export function normalizeQuery(value: string): string {
  return value.normalize('NFKC').toLocaleLowerCase('zh-CN').trim();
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

  function apply(): void {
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
  apply();
}
