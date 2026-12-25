import { develop } from './develop';
import { prepareDrawOnEnter } from './draw';
import { initArticleToc } from './toc';

// Load only the interactive modules that this article actually uses.
if (document.querySelector('.article-image')) void import('./article-images');
if (document.querySelector('.prose [data-footnote-ref]'))
  void import('./footnotes');
if (document.querySelector('.prose .tabs')) void import('./tabs');
if (document.querySelector('.prose .render-block[data-source]'))
  void import('./render-blocks');
if (document.querySelector('.prose .katex-display, .prose .math-inline'))
  void import('./math');

develop(document.querySelectorAll('.prose .article-image img'));

// Batch drawOnEnter reads into the TOC's first-frame read phase, and append
// marginal heading anchors in its write phase so initial load triggers no forced reflow.
initArticleToc(() => {
  const commitDraw = prepareDrawOnEnter(
    document.querySelectorAll('.post .prose :is(h2, mark)'),
  );
  return () => {
    commitDraw();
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
  };
});
