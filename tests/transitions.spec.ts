import { expect, test, type Page } from '@playwright/test';

interface RevealCapture {
  hasVT: boolean;
  type: string;
  pseudos: string[];
}

async function captureNextTransition(
  page: Page,
  action: () => Promise<void>,
): Promise<RevealCapture> {
  await page.addInitScript(() => {
    if (location.href === 'about:srcdoc') return;
    window.addEventListener('pagereveal', (event) => {
      const vt = event.viewTransition;
      if (!vt) {
        Reflect.set(window, '__vtCapture', {
          hasVT: false,
          type: '',
          pseudos: [],
        });
        return;
      }
      vt.ready
        .then(() => {
          const pseudos = [
            ...new Set(
              document
                .getAnimations()
                .map((animation) =>
                  animation.effect instanceof KeyframeEffect
                    ? animation.effect.pseudoElement
                    : null,
                )
                .filter((name): name is string => Boolean(name)),
            ),
          ];
          Reflect.set(window, '__vtCapture', {
            hasVT: true,
            type: document.documentElement.dataset.vt ?? '',
            pseudos,
          });
        })
        .catch(() => {
          Reflect.set(window, '__vtCapture', {
            hasVT: true,
            type: document.documentElement.dataset.vt ?? '',
            pseudos: [],
          });
        });
    });
  });

  await page.evaluate(
    () =>
      new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      ),
  );
  await action();
  await page.waitForFunction(() => Boolean(Reflect.get(window, '__vtCapture')));
  return page.evaluate(
    () => Reflect.get(window, '__vtCapture') as RevealCapture,
  );
}

test('文章列表进入文章页启用共享标题过渡并在结束后清理状态', async ({
  page,
}) => {
  await page.goto('/');
  const capture = await captureNextTransition(page, async () => {
    await page.locator('.post-title a[href="/posts/reader/"]').click();
    await expect(page).toHaveURL('/posts/reader/');
  });

  expect(capture.hasVT).toBe(true);
  expect(capture.type).toBe('drill-in');
  expect(capture.pseudos).toEqual(
    expect.arrayContaining([
      '::view-transition-group(site-header)',
      '::view-transition-group(nav-indicator)',
      '::view-transition-group(site-name)',
      '::view-transition-group(post-title)',
    ]),
  );

  // After the transition settles, temporary attributes and inline names are cleared.
  await expect(page.locator('html')).not.toHaveAttribute('data-vt');
  await expect
    .poll(() =>
      page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>('*')]
          .filter((el) => el.style.getPropertyValue('view-transition-name'))
          .map((el) => el.style.getPropertyValue('view-transition-name')),
      ),
    )
    .toEqual([]);
});

test('主导航与头像跨页过渡携带方向与共享元素', async ({ page }) => {
  await page.goto('/');
  const capture = await captureNextTransition(page, async () => {
    await page
      .getByRole('navigation', { name: '主导航' })
      .getByRole('link', { name: '关于', exact: true })
      .click();
    await expect(page).toHaveURL('/about/');
  });

  expect(capture.hasVT).toBe(true);
  expect(capture.type).toBe('tab-forward');
  expect(capture.pseudos).toEqual(
    expect.arrayContaining([
      '::view-transition-group(nav-indicator)',
      '::view-transition-group(site-avatar)',
    ]),
  );
  await expect(page.locator('html')).not.toHaveAttribute('data-vt');
});

test('生活预览进入详情时为视口内照片启用共享元素过渡', async ({ page }) => {
  await page.goto('/life/');
  const capture = await captureNextTransition(page, async () => {
    await page.locator('.moment-preview[href="/life/media/"]').click();
    await expect(page).toHaveURL('/life/media/');
  });

  expect(capture.hasVT).toBe(true);
  expect(capture.type).toBe('drill-in');
  expect(capture.pseudos).toContain('::view-transition-group(life-media-0)');
  await expect(page.locator('html')).not.toHaveAttribute('data-vt');
});

test('前后文章分页传递翻页方向', async ({ page }) => {
  await page.goto('/posts/reader/');
  const capture = await captureNextTransition(page, async () => {
    await page
      .getByRole('navigation', { name: '前后文章' })
      .getByRole('link', { name: /较新/ })
      .click();
    await expect(page).toHaveURL('/posts/stickers/');
  });

  expect(capture.hasVT).toBe(true);
  expect(capture.type).toBe('slide-prev');
});

test('减少动态效果偏好下跳过跨页和主题视图过渡', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto('/');
  const capture = await captureNextTransition(page, async () => {
    await page
      .getByRole('navigation', { name: '主导航' })
      .getByRole('link', { name: '关于', exact: true })
      .click();
    await expect(page).toHaveURL('/about/');
  });
  expect(capture.hasVT).toBe(false);

  const initialTheme = await page.locator('html').getAttribute('data-theme');
  await page.locator('[data-theme-toggle]').click();
  await expect(page.locator('html')).toHaveAttribute(
    'data-theme',
    initialTheme === 'dark' ? 'light' : 'dark',
  );
  await expect(page.locator('html')).not.toHaveAttribute('data-vt');
  await context.close();
});

test('灯箱切图并关闭后恢复所有缩略图可见性', async ({ page }) => {
  await page.goto('/posts/reader/');
  const triggers = page.locator('.article-image img');
  await page.getByRole('button', { name: '放大图片：Fixture figure' }).click();

  const viewer = page.locator('#image-viewer');
  await expect(viewer).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Escape');
  await expect(viewer).toBeHidden();

  const visibilities = await triggers.evaluateAll((imgs) =>
    imgs.map((img) => getComputedStyle(img).visibility),
  );
  expect(visibilities).toEqual(['visible', 'visible']);
});

test('文章标签页切换时保留滑块过渡状态', async ({ page }) => {
  await page.goto('/posts/reader/');
  await page.evaluate(() => document.fonts.ready);
  const firstGroup = page.locator('.prose .tabs').first();
  const list = firstGroup.locator('.tabs-list');
  await expect(list).toHaveAttribute('data-tabs-ready', '');
  const initialX = await list.evaluate((el) =>
    el.style.getPropertyValue('--tab-x'),
  );

  await firstGroup.getByRole('tab', { name: 'Beta' }).click();
  await expect(list).toHaveAttribute('data-tabs-animated', '');
  const nextX = await list.evaluate((el) =>
    el.style.getPropertyValue('--tab-x'),
  );
  expect(nextX).not.toBe(initialX);
});

test('过渡还没结束时点击导航，立即生效', async ({ page }) => {
  await page.goto('/');
  // Hold the next page's transition open until the click arrives.
  await page.addInitScript(() => {
    window.addEventListener('pagereveal', (event) => {
      void event.viewTransition?.ready.then(() => {
        for (const animation of document.getAnimations()) animation.pause();
        Reflect.set(window, '__held', true);
      });
    });
  });
  const navigation = page.getByRole('navigation', { name: '主导航' });
  const projects = (await navigation
    .getByRole('link', { name: '项目', exact: true })
    .boundingBox())!;
  await navigation.getByRole('link', { name: '生活', exact: true }).click();
  await page.waitForFunction(() => Reflect.get(window, '__held'));
  await page.mouse.click(
    projects.x + projects.width / 2,
    projects.y + projects.height / 2,
  );
  await expect(page).toHaveURL('/projects/');
});
