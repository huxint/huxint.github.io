import { bindGroupFilter } from './filter';

const status = document.querySelector<HTMLElement>('[data-sticker-status]')!;
const timers = new WeakMap<HTMLButtonElement, number>();

document.querySelector('main')?.addEventListener('click', async (event) => {
  const card = (event.target as Element | null)?.closest<HTMLButtonElement>(
    '[data-sticker-code]',
  );
  if (!card) return;
  const code = card.dataset.stickerCode!;
  const label = card.querySelector('code')!;
  let message = '已复制';
  try {
    await navigator.clipboard.writeText(code);
  } catch {
    // No permission, or a page served without HTTPS.
    message = '复制失败';
  }
  status.textContent = `${message} ${code}`;
  label.textContent = message;
  card.classList.add('is-copied');
  clearTimeout(timers.get(card));
  timers.set(
    card,
    window.setTimeout(() => {
      label.textContent = code;
      card.classList.remove('is-copied');
    }, 1200),
  );
});

const count = document.querySelector<HTMLElement>('[data-sticker-count]')!;
const total = count.textContent!;
bindGroupFilter({
  input: document.querySelector<HTMLInputElement>('[data-sticker-filter]')!,
  groups: [...document.querySelectorAll<HTMLElement>('[data-sticker-group]')],
  itemSelector: '[data-sticker-item]',
  searchKey: 'stickerSearch',
  empty: document.querySelector<HTMLElement>('[data-sticker-empty]')!,
  cleanQuery: (query) => query.replaceAll(':', ''),
  onUpdate(query, shown) {
    count.textContent = query ? `找到 ${shown} 个。` : total;
  },
});
