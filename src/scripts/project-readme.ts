const root = document.querySelector<HTMLElement>('[data-project-readme]')!;
const body = root.querySelector<HTMLElement>('[data-readme-body]')!;
const status = root.querySelector<HTMLElement>('[data-readme-status]')!;
const error = root.querySelector<HTMLElement>('[data-readme-error]')!;
const retry = root.querySelector<HTMLButtonElement>('[data-readme-retry]')!;
const repository = root.dataset.repository!;
const readmeUrl = root.dataset.readmeUrl!;

interface EarlyFetch {
  url: string;
  promise: Promise<Response | null>;
}

const parsersPromise = Promise.all([
  import('dompurify'),
  import('github-slugger'),
  import('marked'),
]);

async function render(markdown: string) {
  const [{ default: DOMPurify }, { default: GithubSlugger }, { marked }] =
    await parsersPromise;
  const fragment = DOMPurify.sanitize(
    marked.parse(markdown, { async: false }),
    {
      USE_PROFILES: { html: true },
      RETURN_DOM_FRAGMENT: true,
    },
  );
  const slugger = new GithubSlugger();
  fragment.querySelectorAll('h1, h2, h3, h4, h5, h6').forEach((heading) => {
    heading.id ||= slugger.slug(heading.textContent!);
    if (heading.tagName === 'H1') {
      const subheading = document.createElement('h2');
      subheading.id = heading.id;
      subheading.append(...heading.childNodes);
      heading.replaceWith(subheading);
    }
  });
  fragment.querySelectorAll<HTMLAnchorElement>('a[href]').forEach((link) => {
    const href = link.getAttribute('href')!;
    if (href.startsWith('#')) return;
    link.href = new URL(href, `${repository}/blob/HEAD/`).href;
  });
  fragment
    .querySelectorAll<HTMLElement>(
      'img[src], video[src], audio[src], source[src]',
    )
    .forEach((media) => {
      media.setAttribute(
        'src',
        new URL(media.getAttribute('src')!, readmeUrl).href,
      );
    });
  fragment.querySelectorAll<HTMLImageElement>('img').forEach((image) => {
    image.loading = 'lazy';
    image.decoding = 'async';
  });
  fragment.querySelectorAll('table').forEach((table) => {
    const scroll = document.createElement('div');
    scroll.className = 'table-scroll';
    scroll.tabIndex = 0;
    scroll.setAttribute('role', 'region');
    scroll.setAttribute('aria-label', '表格，可横向滚动');
    table.replaceWith(scroll);
    scroll.append(table);
  });
  body.classList.remove('is-ready');
  body.replaceChildren(fragment);
  void body.offsetWidth;
  body.classList.add('is-ready');
  if (location.hash) {
    document
      .getElementById(decodeURIComponent(location.hash.slice(1)))
      ?.scrollIntoView();
  }
}

async function loadReadme(useEarly = false) {
  root.setAttribute('aria-busy', 'true');
  status.hidden = false;
  error.hidden = true;
  try {
    const host = window as Window & { __readmeFetch?: EarlyFetch };
    const early =
      useEarly && host.__readmeFetch?.url === readmeUrl
        ? host.__readmeFetch.promise
        : undefined;
    delete host.__readmeFetch;
    const response = early
      ? await early
      : await fetch(readmeUrl, { cache: 'no-cache' });
    if (!response || !response.ok)
      throw new Error(`README: ${response?.status ?? 'network'}`);
    await render(await response.text());
  } catch {
    error.hidden = false;
  } finally {
    status.hidden = true;
    root.setAttribute('aria-busy', 'false');
  }
}

retry.addEventListener('click', () => void loadReadme(false));
void loadReadme(true);
