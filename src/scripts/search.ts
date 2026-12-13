interface ResultContent {
  url: string;
  meta: { title: string };
  excerpt: string;
}
interface SearchResult {
  data(): Promise<ResultContent>;
}
interface SearchIndex {
  init?: () => Promise<void>;
  search(query: string): Promise<{ results: SearchResult[] }>;
}

const form = document.querySelector<HTMLFormElement>('.search-form')!;
const input = document.querySelector<HTMLInputElement>('#search-input')!;
const searchStatus = document.querySelector<HTMLElement>('.search-status')!;
const list = document.querySelector<HTMLOListElement>('.search-results')!;
const moreButton = document.querySelector<HTMLButtonElement>('.more-results')!;
const indexPath = '/pagefind/pagefind.js';
const pageSize = 10;

function loadIndex(): Promise<SearchIndex> {
  return (indexPromise ??= import(
    /* @vite-ignore */ indexPath
  ) as Promise<SearchIndex>);
}

function warmIndex(): void {
  if (
    indexPromise ||
    (document as Document & { prerendering?: boolean }).prerendering
  )
    return;
  void loadIndex()
    .then((index) => index.init?.())
    .catch(() => {
      indexPromise = undefined;
    });
}
let indexPromise: Promise<SearchIndex> | undefined;
let requestId = 0;
let debounceTimer: ReturnType<typeof setTimeout>;
let composing = false;
let results: SearchResult[] = [];
let renderedCount = 0;
let loadingMore = false;

function renderResult(result: ResultContent, position: number): HTMLLIElement {
  const item = document.createElement('li');
  item.className = 'search-result';
  item.style.setProperty('--stagger', `${Math.min(position * 24, 160)}ms`);
  const heading = document.createElement('h2');
  heading.className = 'entry-title';
  const link = document.createElement('a');
  link.href = result.url;
  link.textContent = result.meta.title;
  heading.append(link);
  const excerpt = document.createElement('p');
  excerpt.className = 'summary';
  excerpt.innerHTML = result.excerpt;
  item.append(heading, excerpt);
  return item;
}

async function showMore(id: number): Promise<void> {
  if (loadingMore) return;
  loadingMore = true;
  moreButton.disabled = true;
  const start = renderedCount;
  try {
    const batch = await Promise.all(
      results.slice(start, start + pageSize).map((result) => result.data()),
    );
    if (id !== requestId) return;
    list.append(...batch.map(renderResult));
    renderedCount += batch.length;
    moreButton.hidden = renderedCount >= results.length;
  } finally {
    if (id === requestId) moreButton.disabled = false;
    loadingMore = false;
  }
}

function clearResults(): void {
  list.replaceChildren();
  moreButton.hidden = true;
  moreButton.disabled = false;
  results = [];
  renderedCount = 0;
  loadingMore = false;
}

async function search(): Promise<void> {
  const query = input.value.trim();
  const id = ++requestId;
  const url = new URL(location.href);
  if (query) url.searchParams.set('q', query);
  else url.searchParams.delete('q');
  history.replaceState(null, '', url);
  clearResults();

  if (!query) {
    searchStatus.textContent = '输入关键词开始搜索。';
    return;
  }

  searchStatus.textContent = '正在查找…';
  try {
    const index = await loadIndex();
    const response = await index.search(query);
    if (id !== requestId) return;
    results = response.results;
    await showMore(id);
    if (id !== requestId) return;
    searchStatus.textContent = results.length
      ? `找到 ${results.length} 篇文章`
      : `没有找到与「${query}」相关的文章，试试更短的关键词。`;
  } catch {
    if (id !== requestId) return;
    indexPromise = undefined;
    searchStatus.textContent =
      '搜索暂时不可用，请刷新页面重试，或按标签浏览文章。';
  }
}

function scheduleSearch(): void {
  clearTimeout(debounceTimer);
  // Invalidate responses as soon as the input changes, including during IME composition.
  requestId++;
  clearResults();
  if (composing) {
    searchStatus.textContent = '输入完成后开始搜索。';
    return;
  }
  if (!input.value.trim()) {
    void search();
    return;
  }
  searchStatus.textContent = '正在查找…';
  debounceTimer = setTimeout(() => void search(), 120);
}

input.addEventListener('compositionstart', () => {
  composing = true;
  scheduleSearch();
});
input.addEventListener('compositionend', () => {
  composing = false;
  scheduleSearch();
});
input.addEventListener('input', scheduleSearch);
form.addEventListener('submit', (event) => {
  event.preventDefault();
  clearTimeout(debounceTimer);
  if (!composing) void search();
});
moreButton.addEventListener('click', () => {
  const id = requestId;
  void showMore(id).catch(() => {
    if (id !== requestId) return;
    searchStatus.textContent = '加载更多结果失败，请重试。';
  });
});

input.addEventListener('focus', warmIndex, { once: true });
input.value = new URL(location.href).searchParams.get('q') ?? '';
if (input.value.trim()) void search();
else {
  // With a keyboard at hand the page is ready to type into. On touch screens
  // focusing would raise the keyboard over the page.
  if (matchMedia('(hover: hover) and (pointer: fine)').matches)
    input.focus({ preventScroll: true });
  if ('requestIdleCallback' in window)
    requestIdleCallback(warmIndex, { timeout: 1000 });
  else setTimeout(warmIndex, 150);
}
