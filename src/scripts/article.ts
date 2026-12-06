import './article-images';
import './footnotes';
import './tabs';
import './render-blocks';
import './math';

// Each section heading gets a link to itself in the margin. The contents list
// already names the sections, so assistive technology skips these.
for (const heading of document.querySelectorAll<HTMLElement>(
  '.post .prose :is(h2, h3, h4)[id]:not(.footnotes *)',
)) {
  const anchor = document.createElement('a');
  anchor.className = 'heading-anchor';
  anchor.href = `#${encodeURIComponent(heading.id)}`;
  anchor.textContent = '#';
  anchor.tabIndex = -1;
  anchor.setAttribute('aria-hidden', 'true');
  heading.append(anchor);
}

const tocEntries = [
  ...document.querySelectorAll<HTMLAnchorElement>('[data-toc-link]'),
].map((link) => ({ link, id: decodeURIComponent(link.hash.slice(1)) }));
const sections = [...new Set(tocEntries.map(({ id }) => id))].map((id) =>
  document.getElementById(id)!,
);
const article = document.querySelector<HTMLElement>(
  'article[data-pagefind-body]',
)!;
const progress = document.querySelector<HTMLElement>('.reading-progress span')!;
let scrollInset = readScrollInset();
let activeId: string | undefined;
let pendingFrame = false;

function readScrollInset(): number {
  return parseFloat(
    getComputedStyle(document.documentElement).scrollPaddingTop,
  );
}

function activateToc(currentId: string | undefined): void {
  if (currentId === activeId) return;
  activeId = currentId;
  for (const { link, id } of tocEntries) {
    if (id === currentId) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}

function updateReadingPosition(): void {
  const bounds = article.getBoundingClientRect();
  const distance = Math.max(1, bounds.height - innerHeight + scrollInset);
  const fraction = Math.min(
    1,
    Math.max(0, (scrollInset - bounds.top) / distance),
  );
  progress.style.transform = `scaleX(${fraction})`;

  let currentId = sections.at(0)?.id;
  for (const section of sections) {
    if (section.getBoundingClientRect().top <= scrollInset + 16)
      currentId = section.id;
  }
  // A short final section cannot always reach the top of the viewport.
  if (bounds.bottom <= innerHeight) currentId = sections.at(-1)?.id;
  activateToc(currentId);
  pendingFrame = false;
}

function scheduleReadingPosition(): void {
  if (pendingFrame) return;
  pendingFrame = true;
  requestAnimationFrame(updateReadingPosition);
}

updateReadingPosition();
window.addEventListener('scroll', scheduleReadingPosition, { passive: true });
window.addEventListener('resize', () => {
  scrollInset = readScrollInset();
  scheduleReadingPosition();
});
window.addEventListener('pageshow', scheduleReadingPosition);
new ResizeObserver(scheduleReadingPosition).observe(article);

// Jump immediately instead of waiting through a smooth-scroll animation, and
// highlight the chosen heading before the next scroll frame.
for (const { link, id } of tocEntries) {
  link.addEventListener('click', (event) => {
    const heading = document.getElementById(id)!;
    event.preventDefault();
    window.scrollTo({
      top: heading.getBoundingClientRect().top + scrollY - scrollInset,
      behavior: 'instant',
    });
    history.pushState(null, '', link.hash);
    activateToc(id);
    scheduleReadingPosition();

    const details = link.closest('details');
    if (details) details.open = false;
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  });
}
