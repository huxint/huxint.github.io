// Things drawn when the reader gets to them: a highlight, a section's rule, the
// contribution calendar. Everything is styled as drawn; .is-waiting takes the
// ink away, and only from what is still below the screen.
export function prepareDrawOnEnter(elements: Iterable<Element>): () => void {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
  // Measure the whole block: asking for the element itself would lay out the
  // article blocks that content-visibility is skipping.
  const below = [...elements].filter(
    (element) =>
      (element.closest('.prose > *') ?? element).getBoundingClientRect().top >
      innerHeight,
  );
  if (!below.length) return () => {};
  return () => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { isIntersecting, target } of entries) {
          if (!isIntersecting) continue;
          observer.unobserve(target);
          target.classList.remove('is-waiting');
        }
      },
      { rootMargin: '0px 0px -14% 0px' },
    );
    for (const element of below) {
      element.classList.add('is-waiting');
      observer.observe(element);
    }
  };
}

export function drawOnEnter(elements: Iterable<Element>): void {
  prepareDrawOnEnter(elements)();
}
