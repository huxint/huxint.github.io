import { expect, test, type Page } from '@playwright/test';

// How far a heading is from where a jump should leave it.
const offsetOf = (page: Page, id: string) =>
  page.locator(`#${id}`).evaluate((heading) => {
    const inset = parseFloat(
      getComputedStyle(document.documentElement).scrollPaddingTop,
    );
    return Math.abs(heading.getBoundingClientRect().top - inset);
  });

test('滚动动画在压缩后的样式里仍绑定滚动时间线', async ({ page }) => {
  await page.goto('/');
  const timelines = await page.evaluate(() =>
    Object.fromEntries(
      document
        .getAnimations()
        .map((animation) => [
          (animation as CSSAnimation).animationName,
          animation.timeline?.constructor.name,
        ]),
    ),
  );
  expect(timelines).toMatchObject({
    'name-dock': 'ScrollTimeline',
    'wordmark-in': 'ScrollTimeline',
    'entry-in': 'ViewTimeline',
    peek: 'ViewTimeline',
  });
});

test('首页的名字随滚动缩进页眉，与站名重合', async ({ page }) => {
  // Short enough that the fixture's two articles leave room to scroll.
  await page.setViewportSize({ width: 1280, height: 480 });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  const wordmark = page.locator('.wordmark');
  await expect(wordmark).toBeHidden();

  await page.evaluate(() => {
    const probe = document.createElement('div');
    probe.style.cssText = 'position: absolute; height: var(--dock)';
    document.body.append(probe);
    const distance = probe.getBoundingClientRect().height;
    probe.remove();
    window.scrollTo({ top: Math.ceil(distance), behavior: 'instant' });
  });
  await expect(wordmark).toBeVisible();
  await expect
    .poll(async () => {
      const name = (await page.locator('.hero-name').boundingBox())!;
      const mark = (await wordmark.boundingBox())!;
      return Math.max(
        Math.abs(name.x - mark.x),
        Math.abs(name.y - mark.y),
        Math.abs(name.height - mark.height),
      );
    })
    .toBeLessThan(2);
});

test('悬停或聚焦条目时，标记停在它的文字旁边，换一条就滑过去', async ({
  page,
}) => {
  await page.goto('/life/');
  await page.evaluate(() => document.fonts.ready);
  const markOffset = (index: number) =>
    page.locator('.entry-list').evaluate((list, index) => {
      const text = list.children[index]
        .querySelector('.entry-text')!
        .getBoundingClientRect();
      const top = text.top - list.getBoundingClientRect().top;
      const mark = getComputedStyle(list, '::before');
      return mark.opacity === '1'
        ? Math.abs(parseFloat(mark.top) - top) +
            Math.abs(parseFloat(mark.height) - text.height)
        : Infinity;
    }, index);
  for (const index of [0, 1]) {
    // Not hover(): that may scroll, which leaves the pointer on another entry.
    const entry = (await page
      .locator('.entry-list > li')
      .nth(index)
      .boundingBox())!;
    await page.mouse.move(entry.x + 200, entry.y + 40);
    await expect.poll(() => markOffset(index)).toBeLessThan(2);
  }

  // Leaving fades it out; the keyboard brings it back.
  await page.mouse.move(640, 4);
  await expect.poll(() => markOffset(1)).toBe(Infinity);
  await page.keyboard.press('Tab');
  await page.locator('.entry-list a').first().focus();
  await expect.poll(() => markOffset(0)).toBeLessThan(2);
});

test('目录的标记停在正在读的一节旁边', async ({ page }) => {
  await page.goto('/posts/reader/');
  await page.evaluate(() => document.fonts.ready);
  const link = page
    .locator('.toc-sidebar')
    .getByRole('link', { name: 'Tabs', exact: true });
  await link.click();
  await expect(link).toHaveAttribute('aria-current', 'location');
  await expect
    .poll(() =>
      link.evaluate((link) => {
        const list = link.closest('.toc-list')!;
        const mark = getComputedStyle(list, '::before');
        const box = link.getBoundingClientRect();
        const top = box.top - list.getBoundingClientRect().top;
        const middle = parseFloat(mark.top) + parseFloat(mark.height) / 2;
        return Math.abs(middle - (top + box.height / 2));
      }),
    )
    .toBeLessThan(2);
});

test('筛选后留下的条目从原来的位置滑到新位置', async ({ page }) => {
  await page.goto('/stickers/');
  const jump = await page.evaluate(() => {
    const input = document.querySelector<HTMLInputElement>(
      '[data-sticker-filter]',
    )!;
    const item = document
      .querySelector('[data-sticker-code=":angry:"]')!
      .closest<HTMLElement>('[data-sticker-item]')!;
    const before = item.getBoundingClientRect();
    input.value = 'angry';
    input.dispatchEvent(new Event('input'));
    const after = item.getBoundingClientRect();
    const place = [item.offsetLeft, item.offsetTop];
    return {
      moving: item.getAnimations().length,
      distance: Math.hypot(after.x - before.x, after.y - before.y),
      place,
    };
  });
  expect(jump.moving).toBe(1);
  expect(jump.distance).toBeLessThan(1);
});

test('深色从开关处晕开，切回浅色时收回开关', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  const toggle = () =>
    page.evaluate(
      () =>
        new Promise<string[]>((resolve) => {
          document
            .querySelector<HTMLButtonElement>('[data-theme-toggle]')!
            .click();
          const look = () => {
            const effect = document
              .getAnimations()
              .map((animation) => animation.effect as KeyframeEffect)
              .find((effect) =>
                effect.getKeyframes().some((frame) => 'clipPath' in frame),
              );
            if (effect)
              resolve([
                document.documentElement.dataset.vt!,
                effect.pseudoElement!,
              ]);
            else requestAnimationFrame(look);
          };
          look();
        }),
    );
  expect(await toggle()).toEqual(['theme-dark', '::view-transition-new(root)']);
  await expect(page.locator('html')).not.toHaveAttribute('data-vt');
  expect(await toggle()).toEqual([
    'theme-light',
    '::view-transition-old(root)',
  ]);
  await expect(page.locator('html')).not.toHaveAttribute('data-vt');
});

test('高亮在读到时才画出来，减少动态效果时直接显示', async ({
  page,
  browser,
}) => {
  await page.setViewportSize({ width: 1280, height: 320 });
  await page.goto('/posts/reader/');
  const mark = page.locator('.prose mark');
  await expect(mark).toHaveClass(/is-waiting/);
  await mark.scrollIntoViewIfNeeded();
  await expect(mark).not.toHaveClass(/is-waiting/);
  await expect(mark).toHaveCSS('background-size', '100% 100%');

  const context = await browser.newContext({
    reducedMotion: 'reduce',
    viewport: { width: 1280, height: 320 },
  });
  const still = await context.newPage();
  await still.goto('/posts/reader/');
  // The heading links are added in the same step, after the drawing is set up.
  await expect(still.locator('.heading-anchor').first()).toBeAttached();
  await expect(still.locator('.is-waiting')).toHaveCount(0);
  await context.close();
});

test('目录跳转停在标题上，后来排版的内容不会把它推走', async ({ page }) => {
  await page.goto('/posts/reader/');
  await page.evaluate(() => document.fonts.ready);
  const link = page
    .locator('.toc-sidebar')
    .getByRole('link', { name: 'Diagrams', exact: true });
  await link.click();
  const offset = () => offsetOf(page, 'diagrams');
  await expect.poll(offset).toBeLessThan(2);
  await page.waitForTimeout(600);
  expect(await offset()).toBeLessThan(2);
  await expect(link).toHaveAttribute('aria-current', 'location');
});

test('带 #章节 的地址停在标题上', async ({ page }) => {
  await page.goto('/posts/reader/#diagrams');
  const offset = () => offsetOf(page, 'diagrams');
  await expect.poll(offset).toBeLessThan(2);
  await page.waitForTimeout(600);
  expect(await offset()).toBeLessThan(2);
});

test('减少动态效果时，首页的大字留在页眉下面', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto('/');
  await expect(page.locator('.wordmark')).toBeVisible();
  await expect(page.locator('.hero-title')).toHaveCSS('z-index', 'auto');
  await context.close();
});

test('首次进站的动画只播一次，后退时不重播', async ({ page }) => {
  const root = page.locator('html');
  await page.goto('/');
  await expect(root).toHaveClass(/arriving/);
  await page.locator('.post-title a').first().click();
  await expect(page).toHaveURL(/\/posts\//);
  await expect(root).not.toHaveClass(/arriving/);
  await page.goBack();
  await expect(page).toHaveURL('/');
  await expect(root).not.toHaveClass(/arriving/);
});

test('浏览器为补偿排版而滚动时，跳转到的标题不会被松开', async ({ page }) => {
  await page.goto('/posts/reader/');
  await page.evaluate(() => document.fonts.ready);
  await page
    .locator('.toc-sidebar')
    .getByRole('link', { name: 'Diagrams', exact: true })
    .click();
  const offset = () => offsetOf(page, 'diagrams');
  await page.waitForTimeout(900);
  expect(await offset()).toBeLessThan(2);

  await page.evaluate(() => {
    const heading = document.querySelector<HTMLElement>('#diagrams')!;
    const blocks = [...heading.parentElement!.children] as HTMLElement[];
    const above = blocks
      .slice(0, blocks.indexOf(heading))
      .filter((block) => block.offsetHeight > 70);
    const near = above.at(-1)!;
    // A block far above grows and the page scrolls along with it, as scroll
    // anchoring does. Before the page hears of that, a nearer block shrinks.
    window.addEventListener(
      'scroll',
      () => {
        near.style.overflow = 'hidden';
        near.style.height = `${near.offsetHeight - 60}px`;
      },
      { once: true, capture: true },
    );
    above[0].style.paddingBottom = '105px';
    window.scrollBy({ top: 105, behavior: 'instant' });
  });
  await page.waitForTimeout(500);
  expect(await offset()).toBeLessThan(2);

  // A scroll of the reader's own still lets go.
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await expect(
    page.locator('.toc-sidebar [aria-current="location"]'),
  ).toHaveText('First section');
});

for (const [where, id] of [
  ['近处', 'first-section'],
  ['远处', 'diagrams'],
])
  test(`跳到${where}的标题，中途不会闪到别处`, async ({ page }) => {
    await page.goto('/posts/reader/');
    await page.evaluate(() => document.fonts.ready);
    const way = await page.evaluate(
      (id) =>
        new Promise<number[]>((resolve) => {
          const heading = document.getElementById(id)!;
          const inset = parseFloat(
            getComputedStyle(document.documentElement).scrollPaddingTop,
          );
          const painted: number[] = [];
          // An observer made in a frame reports the layout that frame paints.
          // Reports can arrive out of order, so each is filed under its frame.
          const watch = (frame: number) => {
            const arrived =
              frame > 20 &&
              painted.slice(-10).every((distance) => distance < 1);
            if (arrived || frame > 400) {
              resolve(painted.filter(() => true));
              return;
            }
            const observer = new IntersectionObserver(([entry]) => {
              observer.disconnect();
              painted[frame] = Math.abs(entry.boundingClientRect.top - inset);
            });
            observer.observe(heading);
            requestAnimationFrame(() => watch(frame + 1));
          };
          document
            .querySelector<HTMLAnchorElement>(`.toc-sidebar a[href="#${id}"]`)!
            .click();
          requestAnimationFrame(() => watch(0));
        }),
      id,
    );
    const near = way.slice(way.findIndex((distance) => distance <= 901));
    const steps = near
      .slice(1)
      .map((distance, index) => distance - near[index]);
    expect(Math.max(...steps)).toBeLessThan(2);
    expect(near.at(-1)).toBeLessThan(2);
  });

test('远处的章节像翻页一样换过去，目录留在原处，近处的直接滑过去', async ({
  page,
}) => {
  await page.goto('/posts/reader/');
  await page.evaluate(() => document.fonts.ready);
  const jump = (id: string) =>
    page.evaluate(async (id) => {
      const { dataset } = document.documentElement;
      document
        .querySelector<HTMLAnchorElement>(`.toc-sidebar a[href="#${id}"]`)!
        .click();
      const kind = dataset.vt ?? 'scroll';
      let layers: string[] = [];
      while (dataset.vt && !layers.length) {
        await new Promise(requestAnimationFrame);
        layers = document
          .getAnimations()
          .map(({ effect }) => (effect as KeyframeEffect).pseudoElement ?? '')
          .filter((name) => name.startsWith('::view-transition-group'));
      }
      while (dataset.vt) await new Promise(requestAnimationFrame);
      return {
        kind,
        contentsApart: layers.some((name) => name.includes('(toc)')),
      };
    }, id);
  expect(await jump('first-section')).toEqual({
    kind: 'scroll',
    contentsApart: false,
  });
  await page.waitForTimeout(700);
  expect(await jump('diagrams')).toEqual({
    kind: 'jump-down',
    contentsApart: true,
  });
  expect(await jump('first-section')).toEqual({
    kind: 'jump-up',
    contentsApart: true,
  });
});

test('点标题旁的链接，后来排版的内容同样不会把标题推走', async ({ page }) => {
  await page.goto('/posts/reader/');
  await page.evaluate(() => document.fonts.ready);
  // Leaves only the page's own correction, without the browser's anchoring.
  await page.evaluate(() => {
    document.documentElement.style.overflowAnchor = 'none';
    window.scrollTo({ top: 200, behavior: 'instant' });
  });
  const heading = page.locator('#target-section');
  await heading.hover();
  await heading.locator('.heading-anchor').click();
  await expect(page).toHaveURL(/#target-section$/);
  await expect.poll(() => offsetOf(page, 'target-section')).toBeLessThan(2);
  await page.evaluate(() => {
    const above = document.querySelector<HTMLElement>('.prose > p')!;
    above.style.paddingBottom = '105px';
  });
  await expect.poll(() => offsetOf(page, 'target-section')).toBeLessThan(2);
});

test('从目录跳走后，后退回到原来读的位置', async ({ page }) => {
  await page.goto('/posts/reader/');
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => window.scrollTo({ top: 300, behavior: 'instant' }));
  await page
    .locator('.toc-sidebar')
    .getByRole('link', { name: 'Diagrams', exact: true })
    .click();
  await expect.poll(() => offsetOf(page, 'diagrams')).toBeLessThan(2);
  await expect(page.locator('html')).not.toHaveAttribute('data-vt');
  await page.goBack();
  const drift = () => page.evaluate(() => Math.abs(scrollY - 300));
  await expect.poll(drift).toBeLessThan(2);
  await page.waitForTimeout(500);
  expect(await drift()).toBeLessThan(2);
});

test('手机上从目录抽屉跳到远处，抽屉收起并停在标题上', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/posts/reader/');
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => window.scrollTo({ top: 700, behavior: 'instant' }));
  await page.locator('[data-toc-fab]').click();
  const sheet = page.locator('[data-toc-sheet]');
  await expect(sheet).toBeVisible();
  const kind = await sheet
    .getByRole('link', { name: 'Diagrams', exact: true })
    .evaluate((link: HTMLAnchorElement) => {
      link.click();
      return document.documentElement.dataset.vt;
    });
  expect(kind).toBe('jump');
  await expect(sheet).toBeHidden();
  await expect.poll(() => offsetOf(page, 'diagrams')).toBeLessThan(2);
  await expect(page.locator('html')).not.toHaveClass(/dialog-open/);
});
