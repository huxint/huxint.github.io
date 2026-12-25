// Photos that arrive after the page come up like a print in its tray instead of
// popping in. Ones already loaded are left alone.
export function develop(images: Iterable<HTMLImageElement>): void {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  for (const image of images) {
    if (image.complete) continue;
    image.addEventListener(
      'load',
      () => {
        // During a page change the same photo is still fading out in its place.
        if (document.activeViewTransition) return;
        image.animate(
          [
            {
              opacity: 0,
              filter: 'brightness(1.5) contrast(0.6) saturate(0.2)',
            },
            { opacity: 1, filter: 'none' },
          ],
          { duration: 900, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
        );
      },
      { once: true },
    );
  }
}
