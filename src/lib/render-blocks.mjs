import { processHtmlMath, renderHtmlMath } from './remark-html-math.mjs';

const ESCAPE = { '&': '&amp;', '<': '&lt;', '>': '&gt;' };

export function renderBlock(source, meta = '') {
  const [type, ...options] = meta.match(/(?:[^\s"']+|"[^"]*"|'[^']*')+/g) ?? [];
  if (type !== 'html')
    throw new Error(`未知的 render 类型「${type ?? ''}」。仅支持 html。`);

  const caption = options
    .find((option) => option.startsWith('title='))
    ?.slice('title='.length)
    .replace(/^(["'])(.*)\1$/, '$2');
  // A caption may hold formulas; the label read aloud keeps only their source.
  const label = caption?.replace(/\$/g, '') || '交互演示';
  const { html, hasStaticMath, hasDynamicMath } = processHtmlMath(source, {
    allowHtmlClass: true,
    displayWrapper: true,
    throwOnError: false,
  });
  const math = hasDynamicMath
    ? 'dynamic'
    : hasStaticMath
      ? 'static'
      : undefined;

  return {
    type: 'element',
    tagName: 'figure',
    properties: {
      className: ['render-block'],
      dataSource: html,
      dataMath: math,
    },
    children: [
      {
        type: 'element',
        tagName: 'div',
        properties: { className: ['render-canvas'], ariaLabel: label },
        children: [],
      },
      ...(caption
        ? [
            {
              type: 'element',
              tagName: 'figcaption',
              properties: {},
              children: [
                /[$\\]/.test(caption)
                  ? {
                      type: 'raw',
                      value: renderHtmlMath(
                        caption.replace(/[&<>]/g, (c) => ESCAPE[c]),
                      ),
                    }
                  : { type: 'text', value: caption },
              ],
            },
          ]
        : []),
    ],
  };
}
