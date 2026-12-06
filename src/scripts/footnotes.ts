// Footnote references show an inline hover/focus preview of their note.
const refs = [
  ...document.querySelectorAll<HTMLAnchorElement>('.prose [data-footnote-ref]'),
];

if (refs.length > 0) {
  const popover = document.createElement('div');
  popover.className = 'footnote-popover';
  popover.id = 'footnote-popover';
  popover.setAttribute('role', 'tooltip');
  popover.setAttribute('aria-hidden', 'true');

  const label = document.createElement('p');
  label.className = 'footnote-popover-label';
  label.textContent = '注释';

  const content = document.createElement('div');
  content.className = 'footnote-popover-content';
  popover.append(label, content);
  document.body.append(popover);

  let activeRef: HTMLAnchorElement | null = null;
  let hideTimer = 0;

  function hide(): void {
    window.clearTimeout(hideTimer);
    activeRef?.removeAttribute('aria-describedby');
    activeRef = null;
    popover.classList.remove('is-visible');
    popover.setAttribute('aria-hidden', 'true');
  }

  function scheduleHide(): void {
    window.clearTimeout(hideTimer);
    hideTimer = window.setTimeout(hide, 100);
  }

  function position(ref: HTMLAnchorElement): void {
    const rect = ref.getBoundingClientRect();
    const width = popover.offsetWidth;
    const height = popover.offsetHeight;
    const gap = 10;
    const margin = 12;
    const left = Math.min(
      Math.max(rect.left + rect.width / 2 - width / 2, margin),
      innerWidth - width - margin,
    );
    let top = rect.bottom + gap;
    if (top + height > innerHeight - margin) top = rect.top - height - gap;
    if (top < margin) top = rect.bottom + gap;

    popover.style.left = `${left.toFixed(1)}px`;
    popover.style.top = `${top.toFixed(1)}px`;
  }

  function show(ref: HTMLAnchorElement): void {
    const target = document.getElementById(
      decodeURIComponent(ref.hash.slice(1)),
    )!;

    window.clearTimeout(hideTimer);
    activeRef?.removeAttribute('aria-describedby');
    activeRef = ref;
    ref.setAttribute('aria-describedby', popover.id);

    const clone = target.cloneNode(true) as HTMLElement;
    clone.removeAttribute('id');
    clone
      .querySelectorAll('.footnote-backref')
      .forEach((node) => node.remove());
    content.replaceChildren(clone);

    popover.classList.add('is-visible');
    popover.setAttribute('aria-hidden', 'false');
    requestAnimationFrame(() => position(ref));
  }

  for (const ref of refs) {
    ref.addEventListener('pointerenter', () => show(ref));
    ref.addEventListener('pointerleave', scheduleHide);
    ref.addEventListener('focus', () => show(ref));
    ref.addEventListener('blur', scheduleHide);
  }

  popover.addEventListener('pointerenter', () =>
    window.clearTimeout(hideTimer),
  );
  popover.addEventListener('pointerleave', scheduleHide);
  window.addEventListener(
    'scroll',
    () => {
      if (!activeRef) return;
      if (activeRef.matches(':hover, :focus-visible')) position(activeRef);
      else hide();
    },
    { passive: true },
  );
  window.addEventListener('resize', hide);
  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') hide();
  });
}
