// Renders each minimal ink-line meme sticker as a 128×128 SVG with crisp white
// die-cut rim (for light & dark theme legibility), bold ink captions, and CSS motion.

import { C, at } from './draw.mjs';
import { CAPTION_GLYPHS } from './glyphs.mjs';
import { FORMS, LENSES, MOUTHS, brows, eyesOf, skull } from './face.mjs';
import {
  BACK_EXTRAS,
  EXTRAS,
  HANDS,
  HEAD_BACK,
  HEAD_EXTRAS,
  MOTION,
  SKIN_EXTRAS,
} from './props.mjs';

const origin = (where = 'center') =>
  where === 'pivot'
    ? 'transform-box:view-box;transform-origin:0 0'
    : `transform-box:fill-box;transform-origin:${where}`;

function styles(body) {
  const used = Object.keys(MOTION).filter((name) =>
    body.includes(`class="${name}"`),
  );
  if (!used.length) return '';
  const base = used
    .map((name) => `.${name}{${origin(MOTION[name][2])}}`)
    .join('');
  const motion = used
    .map(
      (name) =>
        `.${name}{animation:${name} ${MOTION[name][0]}}@keyframes ${name}{${MOTION[name][1]}}`,
    )
    .join('');
  return `<style>${base}@media(prefers-reduced-motion:no-preference){${motion}}</style>`;
}

// Crisp white paper die-cut border + delicate shadow so pure ink line art reads
// razor-sharp on both warm cream paper and dark mode backgrounds.
const DIE_CUT =
  '<filter id="cut" x="0" y="0" width="128" height="128" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">' +
  '<feGaussianBlur in="SourceAlpha" stdDeviation="2.4" result="far"/>' +
  '<feOffset in="far" dx="0" dy="0.5" result="farShift"/>' +
  '<feComponentTransfer in="farShift" result="rim"><feFuncA type="linear" slope="10"/></feComponentTransfer>' +
  '<feColorMatrix in="rim" type="matrix" values="0 0 0 0 0.08  0 0 0 0 0.07  0 0 0 0 0.06  0 0 0 .12 0" result="shadow"/>' +
  '<feGaussianBlur in="SourceAlpha" stdDeviation="1.8" result="near"/>' +
  '<feComponentTransfer in="near" result="edge"><feFuncA type="linear" slope="16"/></feComponentTransfer>' +
  `<feFlood flood-color="${C.white}"/>` +
  '<feComposite in2="edge" operator="in" result="border"/>' +
  '<feMerge><feMergeNode in="shadow"/><feMergeNode in="border"/><feMergeNode in="SourceGraphic"/></feMerge>' +
  '</filter>';

const escape = (text) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Classic Chinese meme-pack caption: bold solid ink (or vermilion alert) with a
// crisp white sticker halo so complex CJK glyphs stay clean at every size.
const CAPTION = { size: 25, width: 104, bottom: 115, descent: 96 };

function captionText(text, color = C.ink) {
  let advance = 0;
  let left = Infinity;
  let right = 0;
  let descent = CAPTION.descent;
  let d = '';
  for (const character of text) {
    const glyph = CAPTION_GLYPHS[character];
    if (!glyph)
      throw new Error(
        `No outline for “${character}” in the caption “${text}”. Run node scripts/sticker-glyphs.mjs.`,
      );
    const [width, inkLeft, inkRight, below, x, y, path] = glyph;
    if (path) {
      left = Math.min(left, advance + inkLeft);
      right = advance + inkRight;
      descent = Math.max(descent, below);
      d += `M${advance + x} ${y}${path}`;
    }
    advance += width;
  }
  const size = Math.min(CAPTION.size, (CAPTION.width * 1000) / (right - left));
  const scale = size / 1000;
  const x = 64 - ((left + right) / 2) * scale;
  const y = CAPTION.bottom - descent * scale;
  return `<path transform="translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${scale.toFixed(4)})" d="${d}" fill="${color}" stroke="${C.white}" stroke-width="220" stroke-linejoin="round" paint-order="stroke"/>`;
}

function head(sticker) {
  const {
    shape = 'blob',
    eyes = 'dot',
    look = [0, 0],
    brows: brow = 'none',
    mouth = 'smile',
    cheeks = false,
    flush = false,
    glasses = 'none',
    tilt = 0,
    lift = 0,
    extras = [],
    motion,
    blink,
  } = sticker;
  const form = FORMS[shape] ?? FORMS.blob;
  const {
    eyeX,
    eyeY,
    mouth: [mx, my],
  } = form;
  const lens = LENSES[glasses] ?? LENSES.none;
  const eyeMarks = lens.hidesEyes ? '' : eyesOf(eyes, look, eyeX, eyeY);
  const allExtras =
    cheeks && !extras.includes('blush') ? ['blush', ...extras] : extras;
  const from = (table) =>
    allExtras
      .filter((name) => name in table)
      .map((name) =>
        typeof table[name] === 'function' ? table[name](form) : table[name],
      )
      .join('');

  const face =
    from(HEAD_BACK) +
    skull(form, flush) +
    from(SKIN_EXTRAS) +
    (blink ? `<g class="blink">${eyeMarks}</g>` : eyeMarks) +
    brows(brow, eyeX, eyeY) +
    eyeX.map((x) => lens.front(x, eyeY)).join('') +
    lens.bridge(eyeX, eyeY) +
    at(mx, my, MOUTHS[mouth]) +
    from(HEAD_EXTRAS);

  const placed =
    tilt || lift
      ? `<g transform="translate(0 ${lift}) rotate(${tilt} 64 64)">${face}</g>`
      : face;
  return motion ? `<g class="${motion}">${placed}</g>` : placed;
}

export function drawSticker(sticker) {
  const { label, hands = [], extras = [], caption, captionColor } = sticker;
  const poses = hands.map((name) => HANDS[name]);
  const drawing =
    extras
      .filter((name) => name in BACK_EXTRAS)
      .map((name) => BACK_EXTRAS[name])
      .join('') +
    head(sticker) +
    poses.map((pose) => pose.front ?? '').join('') +
    extras
      .filter((name) => name in EXTRAS)
      .map((name) => EXTRAS[name])
      .join('');
  const fitted = caption
    ? `<g transform="translate(64 5) scale(.76) translate(-64 -4)">${drawing}</g>${captionText(caption, captionColor)}`
    : `<g transform="translate(64 64) scale(.93) translate(-64 -64)">${drawing}</g>`;
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="128" height="128">' +
    (label ? `<title>${escape(caption ?? label)}</title>` : '') +
    `<defs>${DIE_CUT}</defs>` +
    styles(fitted) +
    `<g filter="url(#cut)">${fitted}</g>` +
    '</svg>'
  );
}
