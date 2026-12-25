const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let latest: ViewTransition | undefined;

// Makes a change to the page as a view transition, whose kind the styles read
// from data-vt, as they do for the page changes in head-vt.js. Without
// transitions the change is simply made.
export function changeView(
  kind: string,
  change: () => void | Promise<void>,
): ViewTransition | undefined {
  if (
    reducedMotion.matches ||
    typeof document.startViewTransition !== 'function'
  ) {
    void change();
    return;
  }
  const { dataset } = document.documentElement;
  dataset.vt = kind;
  const transition = document.startViewTransition(change);
  latest = transition;
  // Rejects when a click or a newer change cuts it short, which is fine.
  transition.ready.catch(() => {});
  transition.finished.finally(() => {
    if (latest === transition) delete dataset.vt;
  });
  return transition;
}
