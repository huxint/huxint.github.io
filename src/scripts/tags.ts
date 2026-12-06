import { bindGroupFilter } from './filter';

const input = document.querySelector<HTMLInputElement>('[data-tag-filter]');
if (input) {
  const status = document.querySelector<HTMLElement>('[data-tag-status]')!;
  const initialStatus = status.textContent!;
  bindGroupFilter({
    input,
    groups: [...document.querySelectorAll<HTMLElement>('[data-tag-tier]')],
    itemSelector: '[data-tag-item]',
    searchKey: 'tagSearch',
    empty: document.querySelector<HTMLElement>('[data-tag-empty]')!,
    clear: document.querySelector<HTMLButtonElement>('[data-tag-clear]')!,
    onUpdate(query, shown) {
      status.textContent = !query
        ? initialStatus
        : shown > 0
          ? `找到 ${shown} 个标签。`
          : '没有匹配的标签。';
    },
  });
}
