import './theme';

const header = document.querySelector<HTMLElement>('.site-header')!;
let headerFrame = 0;
let scrolled = window.scrollY > 8;

function updateHeaderState(): void {
  header.classList.toggle('is-scrolled', scrolled);
  headerFrame = 0;
}

function scheduleHeaderState(): void {
  const next = window.scrollY > 8;
  if (next === scrolled) return;
  scrolled = next;
  if (headerFrame) return;
  headerFrame = requestAnimationFrame(updateHeaderState);
}

updateHeaderState();
window.addEventListener('scroll', scheduleHeaderState, { passive: true });

// Warm the HTTP cache on browsers without Speculation Rules support.
const supportsSpeculation =
  typeof HTMLScriptElement !== 'undefined' &&
  typeof HTMLScriptElement.supports === 'function' &&
  HTMLScriptElement.supports('speculationrules');

if (!supportsSpeculation) {
  const prefetched = new Set<string>([
    location.origin + location.pathname + location.search,
  ]);
  const saveData =
    (navigator as Navigator & { connection?: { saveData?: boolean } })
      .connection?.saveData === true;

  const prefetchLink = (target: EventTarget | null): void => {
    if (saveData || !(target instanceof Element)) return;
    const link = target.closest<HTMLAnchorElement>('a[href]');
    if (
      !link ||
      link.origin !== location.origin ||
      link.hasAttribute('download') ||
      !link.pathname.endsWith('/')
    )
      return;
    const url = link.origin + link.pathname + link.search;
    if (prefetched.has(url)) return;
    prefetched.add(url);
    const hint = document.createElement('link');
    hint.rel = 'prefetch';
    hint.as = 'document';
    hint.href = url;
    document.head.append(hint);
  };

  document.addEventListener('pointerover', (event) => {
    if (event.pointerType === 'mouse') prefetchLink(event.target);
  });
  document.addEventListener(
    'pointerdown',
    (event) => prefetchLink(event.target),
    { passive: true },
  );
  document.addEventListener('focusin', (event) => prefetchLink(event.target));
}

// "/" goes to the page's own filter when it has one and to search otherwise;
// Ctrl+K or ⌘K always means search.
function isTyping(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLInputElement ||
    target instanceof HTMLTextAreaElement ||
    target instanceof HTMLSelectElement ||
    (target instanceof HTMLElement && target.isContentEditable)
  );
}

document.addEventListener('keydown', (event) => {
  if (event.defaultPrevented || event.isComposing) return;
  const command =
    (event.metaKey || event.ctrlKey) && !event.altKey && !event.shiftKey;
  const search = command && event.key.toLowerCase() === 'k';
  const slash =
    event.key === '/' && !event.metaKey && !event.ctrlKey && !event.altKey;
  if (!search && !(slash && !isTyping(event.target))) return;
  // A dialog on top keeps the keys to itself.
  if (document.querySelector('dialog[open]')) return;

  const field = document.querySelector<HTMLInputElement>(
    '[data-shortcut-focus]',
  );
  const onSearch = location.pathname === '/search/';
  if (field && !field.disabled && (slash || onSearch)) {
    event.preventDefault();
    field.focus();
    field.select();
  } else if (!onSearch) {
    event.preventDefault();
    location.assign('/search/');
  }
});
