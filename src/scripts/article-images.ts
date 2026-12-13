import type { ViewerImage } from './image-viewer';

// Every figure opens in the viewer, which then steps through all of them.
const figures = [...document.querySelectorAll<HTMLElement>('.article-image')];

function viewerImage(figure: HTMLElement): ViewerImage {
  const image = figure.querySelector('img')!;
  return {
    src: image.currentSrc || image.src,
    alt: image.alt,
    caption: figure.querySelector('figcaption')?.textContent || image.alt,
    origin: image,
  };
}

if (figures.length > 0) {
  const prose = figures[0].closest('.prose') ?? document;
  prose.addEventListener('click', (event) => {
    const trigger = (event.target as Element | null)?.closest(
      '.article-image .image-trigger',
    );
    if (!trigger) return;
    const figure = trigger.closest<HTMLElement>('.article-image');
    const position = figure ? figures.indexOf(figure) : -1;
    if (position < 0) return;
    void import('./image-viewer').then(({ openViewer }) => {
      openViewer(figures.map(viewerImage), position);
    });
  });
}
