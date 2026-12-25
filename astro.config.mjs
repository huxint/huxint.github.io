import { globSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import sitemap from '@astrojs/sitemap';
import expressiveCode, { pluginFramesTexts } from 'astro-expressive-code';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { rehypeArticle } from './src/lib/rehype-article.mjs';
import { remarkMoment } from './src/lib/remark-moment.mjs';
import { remarkStickers } from './src/lib/remark-stickers.mjs';
import { remarkArticleExtras } from './src/lib/remark-article-extras.mjs';
import { remarkHtmlMath } from './src/lib/remark-html-math.mjs';
import { lifeMedia } from './src/integrations/life-media.mjs';
import { pluginDiffDetails } from './src/lib/expressive-diff.mjs';

pluginFramesTexts.addLocale('zh', {
  terminalWindowFallbackTitle: '终端',
  copyButtonTooltip: '复制代码',
  copyButtonCopied: '已复制',
});

// Every browser that loads ES modules supports WOFF2; stripping legacy WOFF/TTF
// fallbacks from KaTeX cuts 40 unused font files and shrinks katex.css.
function katexWoff2Only() {
  return {
    name: 'katex-woff2-only',
    enforce: 'pre',
    transform(code, id) {
      if (!id.endsWith('katex/dist/katex.min.css')) return;
      return {
        code: code.replace(
          /,url\(fonts\/[^)]+\.(?:woff|ttf)\) format\("(?:woff|truetype)"\)/g,
          '',
        ),
        map: null,
      };
    },
  };
}

// Dynamic routes (posts, life, tags) share a static import of katex.min.css,
// so pages without any formulas or math diagrams would still block render on it.
function pruneUnusedKatexCss() {
  const katexLink =
    /<link rel="stylesheet" href="\/_astro\/katex\.[^"]+\.css">/;
  return {
    name: 'prune-unused-katex-css',
    hooks: {
      'astro:build:done': async ({ dir }) => {
        const outDir = fileURLToPath(dir);
        await Promise.all(
          globSync(`${outDir}/**/*.html`).map(async (file) => {
            const html = await readFile(file, 'utf8');
            if (
              !katexLink.test(html) ||
              html.includes('class="katex"') ||
              html.includes('data-math=')
            )
              return;
            await writeFile(file, html.replace(katexLink, ''));
          }),
        );
      },
    },
  };
}

export default defineConfig({
  site: 'https://huxint.github.io',
  trailingSlash: 'always',
  redirects: {
    '/tags/C%2B%2B/': '/tags/C++/',
    '/projects/orangutan/': '/projects/orangutan-agent/',
  },
  vite: {
    plugins: [katexWoff2Only()],
    build: {
      // Astro can inline scripts before Vite resolves their dynamic-import preload markers.
      assetsInlineLimit: (filePath) =>
        filePath.endsWith('.js') ? false : undefined,
    },
  },
  integrations: [
    sitemap({ filter: (url) => !url.endsWith('/search/') }),
    lifeMedia(),
    pruneUnusedKatexCss(),
    expressiveCode({
      plugins: [pluginDiffDetails()],
      defaultLocale: 'zh',
      getBlockLocale: () => 'zh',
      themes: ['github-light', 'github-dark'],
      useDarkModeMediaQuery: false,
      themeCssSelector: (theme) => `[data-theme="${theme.type}"]`,
      styleOverrides: {
        borderRadius: 'var(--radius-md)',
        borderColor: 'var(--rule)',
        codeBackground: 'var(--bg-sunken)',
        codeFontFamily: 'var(--font-mono)',
        codeFontSize: 'var(--text-sm)',
        codeLineHeight: '1.75',
        uiFontFamily: 'var(--font-sans)',
        uiFontSize: 'var(--text-xs)',
        frames: {
          frameBoxShadowCssValue: 'none',
          editorActiveTabBackground: 'transparent',
          editorActiveTabForeground: 'var(--muted)',
          editorActiveTabIndicatorHeight: '0px',
          editorTabBarBackground: 'transparent',
          editorTabBarBorderColor: 'var(--rule)',
          editorTabBarBorderBottomColor: 'var(--rule)',
          terminalBackground: 'var(--bg-sunken)',
          terminalTitlebarBackground: 'transparent',
          terminalTitlebarForeground: 'var(--muted)',
          terminalTitlebarBorderBottomColor: 'var(--rule)',
          inlineButtonBackground: 'var(--surface)',
          inlineButtonBorder: 'var(--rule-strong)',
          inlineButtonForeground: 'var(--muted)',
          tooltipSuccessBackground: 'var(--text)',
          tooltipSuccessForeground: 'var(--bg)',
        },
      },
    }),
  ],
  markdown: {
    processor: unified({
      remarkRehype: { footnoteLabel: '注释', footnoteBackLabel: '返回正文' },
      remarkPlugins: [
        remarkMath,
        remarkHtmlMath,
        remarkArticleExtras,
        remarkStickers,
        remarkMoment,
      ],
      rehypePlugins: [[rehypeKatex, { strict: 'error' }], rehypeArticle],
    }),
  },
});
