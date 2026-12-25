import { changeView } from './change-view';

const themeButton = document.querySelector<HTMLButtonElement>(
  '[data-theme-toggle]',
);
const systemTheme = matchMedia('(prefers-color-scheme: dark)');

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

// Outlines of a drop of ink soaking outwards until it covers `reach` pixels in
// every direction: lobed while small, nearly round as it leaves the screen.
function inkOutlines(x: number, y: number, reach: number): string[] {
  const [a, b, c] = Array.from({ length: 3 }, () => Math.random() * 6.28);
  const vertices = 72;
  return [0, 1, 2, 3].map((step) => {
    const spread = step / 3;
    const points = Array.from({ length: vertices }, (_, index) => {
      const angle = (index / vertices) * Math.PI * 2;
      const lobes =
        0.11 * Math.sin(3 * angle + a + step * 0.5) +
        0.06 * Math.sin(7 * angle + b - step * 0.4) +
        0.03 * Math.sin(15 * angle + c);
      const radius = reach * spread * 1.16 * (1 + lobes * (1 - spread / 2));
      return `${(x + Math.cos(angle) * radius).toFixed(1)}px ${(y + Math.sin(angle) * radius).toFixed(1)}px`;
    });
    return `polygon(${points.join(',')})`;
  });
}

themeButton?.addEventListener('click', () => {
  const theme =
    document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  try {
    localStorage.setItem('theme', theme);
  } catch {}

  const transition = changeView(`theme-${theme}`, () => {
    applyTheme(theme);
    // Let MutationObservers (embedded figure iframes) sync before capturing the new frame.
    return Promise.resolve();
  });
  if (!transition) return;

  const rect = themeButton.getBoundingClientRect();
  const x = rect.left + rect.width / 2;
  const y = rect.top + rect.height / 2;
  const radius = Math.hypot(
    Math.max(x, innerWidth - x),
    Math.max(y, innerHeight - y),
  );
  const dark = theme === 'dark';
  let ink: Animation | undefined;
  transition.ready
    .then(() => {
      const outlines = inkOutlines(x, y, radius);
      ink = document.documentElement.animate(
        { clipPath: dark ? outlines : outlines.reverse() },
        {
          duration: 720,
          easing: 'cubic-bezier(0.45, 0, 0.2, 1)',
          fill: 'forwards',
          pseudoElement: `::view-transition-${dark ? 'new' : 'old'}(root)`,
        },
      );
    })
    .catch(() => {});

  // Its last frame is held to the end, and would clip the next change too.
  void transition.finished.finally(() => ink?.cancel());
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
