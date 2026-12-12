import { livePlayer } from './live-player';

export interface ViewerImage {
  src: string;
  alt: string;
  caption: string;
  live?: string;
  origin?: HTMLImageElement;
}

const SMOOTH = 'cubic-bezier(0.32, 0.72, 0, 1)';
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

// Lightbox: steps through one set of images, such as the figures of an
// article or the photos of a life record, flying cleanly from and back to the
// thumbnail on the page.
const viewer = document.querySelector<HTMLDialogElement>('#image-viewer')!;
const frame = viewer.querySelector<HTMLElement>('.image-viewer-frame')!;
const preview = frame.querySelector('img')!;
const clip = frame.querySelector('video')!;
const liveBadge =
  viewer.querySelector<HTMLButtonElement>('[data-viewer-live]')!;
const meta = viewer.querySelector<HTMLElement>('.image-viewer-meta')!;
const count = viewer.querySelector<HTMLElement>('.image-viewer-count')!;
const caption = viewer.querySelector<HTMLElement>('.image-viewer-caption')!;
const viewerLive = livePlayer(clip, frame, liveBadge);

let images: ViewerImage[] = [];
let index = 0;
let closing = false;
let activeAnim: Animation | undefined;
let radiusAnim: Animation | undefined;
let hiddenOrigin: HTMLElement | null = null;

function restoreOrigin(): void {
  if (!hiddenOrigin) return;
  hiddenOrigin.style.visibility = '';
  hiddenOrigin = null;
}

function hideOrigin(origin: HTMLElement | undefined): void {
  restoreOrigin();
  if (!origin) return;
  origin.style.visibility = 'hidden';
  hiddenOrigin = origin;
}

function visibleRect(el: HTMLElement | undefined): DOMRect | null {
  if (!el || !el.isConnected) return null;
  const r = el.getBoundingClientRect();
  if (r.width === 0 || r.height === 0) return null;
  if (
    r.bottom <= 0 ||
    r.top >= innerHeight ||
    r.right <= 0 ||
    r.left >= innerWidth
  )
    return null;
  return r;
}

function flipTransform(from: DOMRect, to: DOMRect): string {
  const dx = from.left + from.width / 2 - (to.left + to.width / 2);
  const dy = from.top + from.height / 2 - (to.top + to.height / 2);
  const sx = from.width / to.width;
  const sy = from.height / to.height;
  const ratioDiff = Math.abs(sx - sy) / Math.max(sx, sy);
  return ratioDiff < 0.05
    ? `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`
    : `translate(${dx}px, ${dy}px) scale(${Math.min(sx, sy)})`;
}

function clearFrameStyle(): void {
  activeAnim?.cancel();
  activeAnim = undefined;
  radiusAnim?.cancel();
  radiusAnim = undefined;
  frame.style.transform = '';
  frame.style.opacity = '';
  preview.style.borderRadius = '';
  viewer.style.removeProperty('--viewer-bg-alpha');
  viewer.classList.remove('is-dragging');
}

function show(next: number): void {
  index = (next + images.length) % images.length;
  const image = images[index];
  viewerLive.stop();
  preview.src = image.src;
  preview.alt = image.alt;
  caption.textContent = image.caption;
  count.textContent =
    images.length > 1 ? `${index + 1} / ${images.length}` : '';
  liveBadge.hidden = !image.live;
  if (image.live) {
    clip.src = image.live;
    if (!reducedMotion.matches) viewerLive.play();
  } else clip.removeAttribute('src');
  for (const offset of [-1, 1]) {
    const neighbour = images[(index + offset + images.length) % images.length];
    if (neighbour !== image) new Image().src = neighbour.src;
  }
}

function step(delta: number, startOffset = 0): void {
  if (images.length < 2 || closing) return;
  clearFrameStyle();
  show(index + delta);
  if (!reducedMotion.matches) {
    const startX = startOffset ? startOffset : delta * 32;
    activeAnim = frame.animate(
      [
        { opacity: 0, transform: `translateX(${startX}px) scale(0.985)` },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 260, easing: SMOOTH },
    );
  }
}

function animateOpen(
  origin: HTMLImageElement | undefined,
  originRect: DOMRect | null,
  originRadius: string,
): void {
  if (reducedMotion.matches) return;
  const target = frame.getBoundingClientRect();
  if (!originRect || target.width === 0 || target.height === 0) {
    activeAnim = frame.animate(
      [
        { opacity: 0, transform: 'scale(0.94)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 260, easing: SMOOTH },
    );
    return;
  }

  hideOrigin(origin);
  const startTransform = flipTransform(originRect, target);
  const scale = Math.min(
    originRect.width / target.width,
    originRect.height / target.height,
  );
  const radiusPx = parseFloat(originRadius);
  const startRadius =
    Number.isFinite(radiusPx) && scale > 0
      ? `${(radiusPx / scale).toFixed(1)}px`
      : '';
  const endRadius = getComputedStyle(preview).borderRadius;

  activeAnim = frame.animate(
    [{ transform: startTransform }, { transform: 'none' }],
    { duration: 340, easing: SMOOTH },
  );
  if (startRadius) {
    radiusAnim = preview.animate(
      [{ borderRadius: startRadius }, { borderRadius: endRadius }],
      { duration: 340, easing: SMOOTH },
    );
  }
  activeAnim.finished.finally(restoreOrigin);
}

export function openViewer(
  items: ViewerImage[],
  start: number,
  label = '',
): void {
  closing = false;
  viewer.classList.remove('is-closing');
  clearFrameStyle();

  const origin = items[start]?.origin;
  const originRect = visibleRect(origin);
  const originRadius = origin ? getComputedStyle(origin).borderRadius : '6px';

  images = items;
  viewer.classList.toggle('is-gallery', items.length > 1);
  meta.textContent = label;
  show(start);
  viewer.showModal();
  document.documentElement.classList.add('dialog-open');

  if (preview.complete && preview.naturalWidth > 0) {
    animateOpen(origin, originRect, originRadius);
  } else if (!reducedMotion.matches) {
    // Wait briefly for the full-size photo to report dimensions so FLIP lands accurately.
    preview.addEventListener(
      'load',
      () => {
        if (!viewer.open || closing) return;
        animateOpen(origin, originRect, originRadius);
      },
      { once: true },
    );
  }
}

export function closeViewer(): void {
  if (!viewer.open || closing) return;
  if (reducedMotion.matches) {
    clearFrameStyle();
    restoreOrigin();
    viewer.close();
    return;
  }

  closing = true;
  viewerLive.stop();
  const currentTransform = frame.style.transform || 'none';
  activeAnim?.cancel();
  activeAnim = undefined;
  frame.style.transform = '';
  viewer.classList.remove('is-dragging');
  viewer.style.removeProperty('--viewer-bg-alpha');
  viewer.classList.add('is-closing');

  const origin = images[index]?.origin;
  const originRect = visibleRect(origin);
  const target = frame.getBoundingClientRect();

  let anim: Animation;
  if (originRect && target.width > 0 && target.height > 0) {
    hideOrigin(origin);
    const endTransform = flipTransform(originRect, target);
    const scale = Math.min(
      originRect.width / target.width,
      originRect.height / target.height,
    );
    const radiusPx = parseFloat(getComputedStyle(origin!).borderRadius);
    if (Number.isFinite(radiusPx) && scale > 0) {
      radiusAnim = preview.animate(
        [
          { borderRadius: getComputedStyle(preview).borderRadius },
          { borderRadius: `${(radiusPx / scale).toFixed(1)}px` },
        ],
        { duration: 240, easing: SMOOTH, fill: 'forwards' },
      );
    }
    anim = frame.animate(
      [
        { transform: currentTransform, opacity: 1 },
        { transform: endTransform, opacity: 1, offset: 0.85 },
        { transform: endTransform, opacity: 0 },
      ],
      { duration: 240, easing: SMOOTH, fill: 'forwards' },
    );
  } else {
    anim = frame.animate(
      [
        { transform: currentTransform, opacity: 1 },
        { transform: 'translateY(14px) scale(0.94)', opacity: 0 },
      ],
      {
        duration: 200,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        fill: 'forwards',
      },
    );
  }

  activeAnim = anim;
  anim.finished
    .catch(() => {})
    .finally(() => {
      restoreOrigin();
      viewer.classList.remove('is-closing');
      clearFrameStyle();
      closing = false;
      if (viewer.open) viewer.close();
    });
}

viewer
  .querySelector('[data-viewer-close]')!
  .addEventListener('click', closeViewer);
viewer
  .querySelectorAll<HTMLElement>('[data-viewer-step]')
  .forEach((button) =>
    button.addEventListener('click', () =>
      step(Number(button.dataset.viewerStep)),
    ),
  );
viewer.addEventListener('click', (event) => {
  const target = event.target as HTMLElement;
  if (target === viewer || target.classList.contains('image-viewer-stage'))
    closeViewer();
});
viewer.addEventListener('cancel', (event) => {
  event.preventDefault();
  closeViewer();
});
viewer.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowLeft') step(-1);
  else if (event.key === 'ArrowRight') step(1);
});
viewer.addEventListener('close', () => {
  viewerLive.stop();
  restoreOrigin();
  clearFrameStyle();
  viewer.classList.remove('is-closing');
  closing = false;
  document.documentElement.classList.remove('dialog-open');
});

// Touch gesture: swipe horizontally between photos, or drag vertically to dismiss.
let swipe:
  | {
      id: number;
      x: number;
      y: number;
      axis?: 'x' | 'y';
      dx: number;
      dy: number;
    }
  | undefined;

frame.addEventListener('pointerdown', (event) => {
  if (event.pointerType === 'mouse' || closing) return;
  swipe = {
    id: event.pointerId,
    x: event.clientX,
    y: event.clientY,
    dx: 0,
    dy: 0,
  };
});

frame.addEventListener('pointermove', (event) => {
  if (!swipe || swipe.id !== event.pointerId || reducedMotion.matches) return;
  const dx = event.clientX - swipe.x;
  const dy = event.clientY - swipe.y;
  swipe.dx = dx;
  swipe.dy = dy;
  if (!swipe.axis && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) {
    swipe.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
    viewer.classList.add('is-dragging');
  }
  if (swipe.axis === 'x') {
    const damp = images.length > 1 ? 0.65 : 0.25;
    frame.style.transform = `translateX(${(dx * damp).toFixed(1)}px)`;
  } else if (swipe.axis === 'y') {
    const scale = 1 - Math.min(Math.abs(dy) / 1400, 0.14);
    const alpha = Math.max(0.25, 0.94 * (1 - Math.abs(dy) / 500));
    frame.style.transform = `translateY(${dy.toFixed(1)}px) scale(${scale.toFixed(3)})`;
    viewer.style.setProperty('--viewer-bg-alpha', alpha.toFixed(3));
  }
});

function endSwipe(event: PointerEvent, cancelled: boolean): void {
  if (!swipe || swipe.id !== event.pointerId) return;
  const dx = event.clientX - swipe.x;
  const dy = event.clientY - swipe.y;
  const axis = swipe.axis;
  swipe = undefined;
  viewer.classList.remove('is-dragging');

  if (!cancelled && axis === 'y' && Math.abs(dy) > 96) {
    closeViewer();
    return;
  }
  if (
    !cancelled &&
    Math.abs(dx) > 48 &&
    Math.abs(dx) > Math.abs(dy) * 1.5 &&
    images.length > 1
  ) {
    step(dx < 0 ? 1 : -1);
    return;
  }

  // Spring back if gesture was released short of threshold.
  const fromTransform = frame.style.transform;
  frame.style.transform = '';
  viewer.style.removeProperty('--viewer-bg-alpha');
  if (fromTransform && !reducedMotion.matches) {
    activeAnim = frame.animate(
      [{ transform: fromTransform }, { transform: 'none' }],
      { duration: 240, easing: SMOOTH },
    );
  }
}

frame.addEventListener('pointerup', (event) => endSwipe(event, false));
frame.addEventListener('pointercancel', (event) => endSwipe(event, true));
