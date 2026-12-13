const themeButton = document.querySelector<HTMLButtonElement>(
  '[data-theme-toggle]',
);
const systemTheme = matchMedia('(prefers-color-scheme: dark)');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let transitionToken = 0;

function storedTheme(): string | null {
  try {
    return localStorage.getItem('theme');
  } catch {
    return null;
  }
}

const themeColor = document.querySelector<HTMLMetaElement>(
  'meta[name="theme-color"]',
);

function applyTheme(theme: string): void {
  document.documentElement.dataset.theme = theme;
  if (themeColor) themeColor.content = theme === 'dark' ? '#161619' : '#f6f2ea';
  const label = `切换到${theme === 'dark' ? '浅' : '深'}色模式`;
  themeButton?.setAttribute('aria-label', label);
  themeButton?.setAttribute('title', label);
}

applyTheme(document.documentElement.dataset.theme!);
if ((document as Document & { prerendering?: boolean }).prerendering) {
  document.addEventListener(
    'prerenderingchange',
    () => {
      const preference = storedTheme();
      applyTheme(
        preference === 'light' || preference === 'dark'
          ? preference
          : systemTheme.matches
            ? 'dark'
            : 'light',
      );
    },
    { once: true },
  );
}

themeButton?.addEventListener('click', () => {
  const theme =
    document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  try {
    localStorage.setItem('theme', theme);
  } catch {}

  if (
    reducedMotion.matches ||
    typeof document.startViewTransition !== 'function'
  ) {
    applyTheme(theme);
    return;
  }

  const rect = themeButton.getBoundingClientRect();
  const x = rect.left + rect.width / 2;
  const y = rect.top + rect.height / 2;
  const radius = Math.hypot(
    Math.max(x, innerWidth - x),
    Math.max(y, innerHeight - y),
  );
  const root = document.documentElement;
  const token = ++transitionToken;
  root.dataset.vt = 'theme';

  const transition = document.startViewTransition(() => {
    applyTheme(theme);
    // Let MutationObservers (embedded figure iframes) sync before capturing the new frame.
    return Promise.resolve();
  });

  transition.ready
    .then(() => {
      root.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${radius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 420,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          pseudoElement: '::view-transition-new(root)',
        },
      );
    })
    .catch(() => {});

  transition.finished.finally(() => {
    if (transitionToken === token && root.dataset.vt === 'theme') {
      delete root.dataset.vt;
    }
  });
});

systemTheme.addEventListener('change', ({ matches }) => {
  if (!['light', 'dark'].includes(storedTheme() ?? ''))
    applyTheme(matches ? 'dark' : 'light');
});

window.addEventListener('storage', ({ key }) => {
  if (key !== 'theme') return;
  const preference = storedTheme();
  applyTheme(
    preference === 'light' || preference === 'dark'
      ? preference
      : systemTheme.matches
        ? 'dark'
        : 'light',
  );
});
