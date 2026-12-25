import { bindGroupFilter } from './filter';

const input = document.querySelector<HTMLInputElement>('[data-tag-filter]');
if (input) {
  const status = document.querySelector<HTMLElement>('[data-tag-status]')!;
  bindGroupFilter({
    input,
    groups: [...document.querySelectorAll<HTMLElement>('[data-tag-tier]')],
    itemSelector: '[data-tag-item]',
    searchKey: 'tagSearch',
    empty: document.querySelector<HTMLElement>('[data-tag-empty]')!,
    clear: document.querySelector<HTMLButtonElement>('[data-tag-clear]')!,
    onUpdate(query, shown) {
      status.textContent = query ? `${shown} 个` : '';
    },
  });
}
