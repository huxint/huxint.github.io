(() => {
  if (
    !('onpagereveal' in window) ||
    matchMedia('(prefers-reduced-motion: reduce)').matches
  )
    return;

  const HANDOFF_KEY = '__vt';
  const TABS = new Map([
    ['/', 0],
    ['/life/', 1],
    ['/projects/', 2],
    ['/tags/', 3],
    ['/about/', 4],
    ['/search/', 5],
  ]);

  const normalize = (href) => {
    const url = new URL(href, location.href);
    try {
      return decodeURIComponent(url.pathname);
    } catch {
      return url.pathname;
    }
  };

  const parse = (path) => {
    if (TABS.has(path))
      return { kind: 'index', section: path, tab: TABS.get(path) };
    for (const section of ['/posts/', '/life/', '/projects/', '/tags/']) {
      if (path.startsWith(section)) return { kind: 'detail', section, tab: -1 };
    }
    return { kind: 'other', section: path, tab: -1 };
  };

  const isVisible = (el) => {
    if (!el) return false;
    const r = el.getBoundingClientRect();
    return (
      r.width > 0 &&
      r.height > 0 &&
      r.bottom > 24 &&
      r.top < innerHeight - 12 &&
      r.right > 0 &&
      r.left < innerWidth
    );
  };

  const isSingleLine = (el) => {
    if (!el) return false;
    const lh = parseFloat(getComputedStyle(el).lineHeight);
    return Number.isFinite(lh) && el.getBoundingClientRect().height < lh * 1.45;
  };

  const tagged = [];
  const taggedNames = [];
  const tag = (el, name, cls) => {
    if (!isVisible(el)) return false;
    el.style.setProperty('view-transition-name', name);
    if (cls) el.style.setProperty('view-transition-class', cls);
    tagged.push(el);
    taggedNames.push(name);
    return true;
  };

  const clearTags = () => {
    for (const el of tagged) {
      el.style.removeProperty('view-transition-name');
      el.style.removeProperty('view-transition-class');
    }
    tagged.length = 0;
    taggedNames.length = 0;
  };

  // Where the name is: large on the home page until it has scrolled into the
  // header, the about page's title next to that, the wordmark otherwise.
  const nameOn = (path, otherPath) => {
    const hero = document.querySelector('.hero-name');
    const large =
      path === '/'
        ? hero?.parentElement.getBoundingClientRect().bottom > 88
        : otherPath === '/';
    return hero && large ? hero : document.querySelector('.wordmark');
  };

  const findLink = (selector, path) =>
    [...document.querySelectorAll(selector)].find(
      (link) => normalize(link.href) === path,
    );

  let lastClick = null;
  document.addEventListener(
    'click',
    (event) => {
      const link =
        event.target instanceof Element
          ? event.target.closest('a[href]')
          : null;
      if (!link || link.origin !== location.origin) return;
      lastClick = {
        el: link,
        path: normalize(link.href),
        rel: link.getAttribute('rel') || '',
        at: performance.now(),
      };
    },
    true,
  );

  const freshClick = (toPath) =>
    lastClick &&
    lastClick.path === toPath &&
    performance.now() - lastClick.at < 1500
      ? lastClick
      : null;

  const classify = (fromPath, toPath, activation, click) => {
    if (fromPath === toPath) return 'fade';
    if (click) {
      if (click.rel === 'prev') return 'slide-prev';
      if (click.rel === 'next') return 'slide-next';
    }
    const from = parse(fromPath);
    const to = parse(toPath);
    if (from.tab >= 0 && to.tab >= 0) {
      return to.tab > from.tab ? 'tab-forward' : 'tab-backward';
    }
    if (
      from.kind === 'detail' &&
      to.kind === 'detail' &&
      from.section === to.section
    ) {
      if (activation?.navigationType === 'traverse') {
        const fromIdx = activation.from?.index ?? 0;
        const toIdx = activation.entry?.index ?? 0;
        if (toIdx !== fromIdx)
          return toIdx < fromIdx ? 'slide-prev' : 'slide-next';
      }
      return 'fade';
    }
    if (from.section === '/posts/' && to.section === '/tags/') {
      return activation?.navigationType === 'traverse'
        ? 'drill-out'
        : 'drill-in';
    }
    if (from.section === '/tags/' && to.section === '/posts/')
      return 'drill-in';
    if (to.kind === 'detail' && from.kind !== 'detail') return 'drill-in';
    if (from.kind === 'detail' && to.kind !== 'detail') return 'drill-out';
    return 'fade';
  };

  const applyShared = (role, curPath, otherPath, handoff, click) => {
    const cur = parse(curPath);
    const other = parse(otherPath);
    const allow = (name) =>
      role === 'from' || !handoff?.names || handoff.names.includes(name);
    let singleLine = false;

    const name = nameOn(curPath, otherPath);
    const nameSize = name?.getBoundingClientRect().height ?? 0;
    if ((curPath === '/' || otherPath === '/') && allow('site-name')) {
      const shrinks = handoff?.nameSize > nameSize * 1.2;
      tag(name, 'site-name', shrinks ? 'vt-name vt-name-shrink' : 'vt-name');
    }

    const isPostList = (route) =>
      route.section === '/' ||
      (route.section === '/tags/' && route.kind === 'detail') ||
      route.section === '/search/';
    if (cur.section === '/posts/' && isPostList(other) && allow('post-title')) {
      const heading = document.querySelector('.post-header h1.page-title');
      singleLine = isSingleLine(heading);
      const cls =
        role === 'to' && (handoff?.singleLine ?? true) && singleLine
          ? 'vt-shared vt-title-scale'
          : 'vt-shared vt-title';
      tag(heading, 'post-title', cls);
    } else if (
      isPostList(cur) &&
      other.section === '/posts/' &&
      allow('post-title')
    ) {
      const link = findLink(
        '.post-title a, .search-result .entry-title a',
        otherPath,
      );
      const heading = link?.closest('.post-title, .entry-title');
      singleLine = isSingleLine(heading);
      const cls =
        role === 'to' && (handoff?.singleLine ?? false) && singleLine
          ? 'vt-shared vt-title-scale'
          : 'vt-shared vt-title';
      tag(heading, 'post-title', cls);
    }

    if (
      curPath === '/projects/' &&
      other.section === '/projects/' &&
      other.kind === 'detail' &&
      allow('project-title')
    ) {
      const link = findLink('.project .section-title a', otherPath);
      tag(link, 'project-title', 'vt-shared vt-title-scale');
    } else if (
      cur.section === '/projects/' &&
      cur.kind === 'detail' &&
      otherPath === '/projects/' &&
      allow('project-title')
    ) {
      tag(
        document.querySelector('.project-title-target'),
        'project-title',
        'vt-shared vt-title-scale',
      );
    }

    if (cur.section === '/tags/' && cur.kind === 'detail') {
      if (
        role === 'from' &&
        other.section === '/tags/' &&
        other.kind === 'detail'
      ) {
        if (click?.el?.matches('.tag-related a')) {
          tag(click.el, 'tag-title', 'vt-shared vt-title-scale');
        }
      } else if (
        (role === 'from' && otherPath === '/tags/') ||
        (role === 'to' && allow('tag-title'))
      ) {
        tag(
          document.querySelector('.tag-title-target'),
          'tag-title',
          'vt-shared vt-title-scale',
        );
      }
    } else if (
      other.section === '/tags/' &&
      other.kind === 'detail' &&
      allow('tag-title')
    ) {
      if (curPath === '/tags/') {
        tag(
          findLink('.tag-tier-tags a', otherPath),
          'tag-title',
          'vt-shared vt-title-scale',
        );
      } else if (
        role === 'from' &&
        click?.el?.matches('.tag-links a, .tag-related a')
      ) {
        tag(click.el, 'tag-title', 'vt-shared vt-title-scale');
      } else if (
        role === 'to' &&
        lastClick?.path === otherPath &&
        lastClick.el?.isConnected &&
        lastClick.el.matches('.tag-links a, .tag-related a')
      ) {
        tag(lastClick.el, 'tag-title', 'vt-shared vt-title-scale');
      }
    }

    if (
      curPath === '/life/' &&
      other.section === '/life/' &&
      other.kind === 'detail'
    ) {
      const preview = findLink('.moment-preview', otherPath);
      if (preview) {
        const prints = [
          ...preview.querySelectorAll('.moment-preview-prints img'),
        ].slice(0, 3);
        prints.forEach((img, index) => {
          const name = `life-media-${index}`;
          if (allow(name)) tag(img, name, 'vt-shared vt-media');
        });
      }
    } else if (
      cur.section === '/life/' &&
      cur.kind === 'detail' &&
      otherPath === '/life/'
    ) {
      const media = [
        ...document.querySelectorAll('.moment .moment-cell img'),
      ].slice(0, 3);
      media.forEach((img, index) => {
        const name = `life-media-${index}`;
        if (allow(name)) tag(img, name, 'vt-shared vt-media');
      });
    }

    if (curPath === '/' && otherPath === '/about/' && allow('site-avatar')) {
      tag(
        document.querySelector('.gorilla-stage'),
        'site-avatar',
        'vt-shared vt-avatar',
      );
    } else if (
      curPath === '/about/' &&
      otherPath === '/' &&
      allow('site-avatar')
    ) {
      tag(
        document.querySelector('.stamp'),
        'site-avatar',
        'vt-shared vt-avatar',
      );
    }

    return { singleLine, nameSize };
  };

  // While a transition runs, clicks land on the root element instead of what is
  // shown. A press ends it early, and its click goes to what is there.
  let interrupted = false;
  window.addEventListener(
    'pointerdown',
    () => {
      const running = document.activeViewTransition;
      interrupted = Boolean(running);
      running?.skipTransition();
    },
    true,
  );
  window.addEventListener(
    'click',
    (event) => {
      if (!interrupted || event.target !== document.documentElement) return;
      interrupted = false;
      document
        .elementFromPoint(event.clientX, event.clientY)
        ?.dispatchEvent(new MouseEvent('click', event));
    },
    true,
  );

  window.addEventListener('pageswap', (event) => {
    clearTags();
    if (!event.viewTransition || !event.activation?.entry?.url) return;
    const fromPath = normalize(location.href);
    const toPath = normalize(event.activation.entry.url);
    const click = freshClick(toPath);
    const type = classify(fromPath, toPath, event.activation, click);
    const shared = applyShared('from', fromPath, toPath, null, click);
    try {
      sessionStorage.setItem(
        HANDOFF_KEY,
        JSON.stringify({
          from: fromPath,
          to: toPath,
          type,
          ...shared,
          names: [...taggedNames],
          at: Date.now(),
        }),
      );
    } catch {}
    event.viewTransition.finished.finally(clearTags);
  });

  let revealToken = 0;
  window.addEventListener('pagereveal', (event) => {
    clearTags();
    const activation = event.activation || navigation?.activation;
    if (!event.viewTransition || !activation?.from?.url) return;
    const fromPath = normalize(activation.from.url);
    const toPath = normalize(location.href);
    let handoff = null;
    try {
      const raw = sessionStorage.getItem(HANDOFF_KEY);
      sessionStorage.removeItem(HANDOFF_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (
          parsed.from === fromPath &&
          parsed.to === toPath &&
          Date.now() - parsed.at < 5000
        ) {
          handoff = parsed;
        }
      }
    } catch {}
    const type = handoff?.type || classify(fromPath, toPath, activation, null);
    const token = ++revealToken;
    document.documentElement.dataset.vt = type;
    event.viewTransition.types?.add(type);
    applyShared('to', toPath, fromPath, handoff, null);
    event.viewTransition.finished.finally(() => {
      clearTags();
      if (
        revealToken === token &&
        document.documentElement.dataset.vt === type
      ) {
        delete document.documentElement.dataset.vt;
      }
    });
  });
})();
