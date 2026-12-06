// Draws an editorial ink-doodle sticker as a 128×128 SVG with crisp paper
// die-cut rim, subtle drop shadow, vermilion seal accents, and CSS motion.

import { C } from './draw.mjs';
import { CAPTION_GLYPHS } from './glyphs.mjs';
import { EYE_X, FORMS, LENSES, MOUTHS, brows, eyesOf, skull } from './face.mjs';
import {
  BACK_EXTRAS,
  BODIES,
  EXTRAS,
  GEAR,
  HANDS,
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

// Clean white paper die-cut border + subtle drop shadow so ink doodles read
// crisply on both warm light paper and dark theme backgrounds.
const DIE_CUT =
  '<filter id="cut" x="0" y="0" width="128" height="128" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">' +
  '<feGaussianBlur in="SourceAlpha" stdDeviation="2.9" result="far"/>' +
  '<feOffset in="far" dx="0" dy="0.6" result="farShift"/>' +
  '<feComponentTransfer in="farShift" result="rim"><feFuncA type="linear" slope="11"/></feComponentTransfer>' +
  '<feColorMatrix in="rim" type="matrix" values="0 0 0 0 0.08  0 0 0 0 0.07  0 0 0 0 0.06  0 0 0 .18 0" result="shadow"/>' +
  '<feGaussianBlur in="SourceAlpha" stdDeviation="2.1" result="near"/>' +
  '<feComponentTransfer in="near" result="edge"><feFuncA type="linear" slope="14"/></feComponentTransfer>' +
  `<feFlood flood-color="${C.white}"/>` +
  '<feComposite in2="edge" operator="in" result="border"/>' +
  '<feMerge><feMergeNode in="shadow"/><feMergeNode in="border"/><feMergeNode in="SourceGraphic"/></feMerge>' +
  '</filter>';

const escape = (text) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const CAPTION = { size: 25, width: 108, bottom: 115.5, descent: 96 };

function captionText(text, color = C.white) {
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
  return `<path transform="translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${scale.toFixed(4)})" d="${d}" fill="${color}" stroke="${C.ink}" stroke-width="270" stroke-linejoin="round" paint-order="stroke"/>`;
}

function gatherDefs(body) {
  const defs = new Map();
  const drawing = body.replace(
    /<(clipPath|radialGradient|linearGradient) id="([^"]+)"[^>]*>.*?<\/\1>/g,
    (node, _tag, id) => {
      if (!defs.has(id)) defs.set(id, node);
      return '';
    },
  );
  const used = new Set(
    [...drawing.matchAll(/url\(#([^)]+)\)/g)].map(([, id]) => id),
  );
  const kept = [...defs.entries()]
    .filter(([id]) => used.has(id))
    .map(([, node]) => node)
    .join('');
  return [kept, drawing];
}

function head(sticker) {
  const {
    shape = 'round',
    eyes = 'open',
    look = [0, 0],
    brows: brow = 'none',
    mouth = 'smile',
    cheeks = false,
    glasses = 'none',
    gear = [],
    body = 'doodle',
    tilt = 0,
    pivot = [64, 96],
    squash = [1, 1],
    lift = 0,
    extras = [],
    motion,
    blink,
  } = sticker;
  const shapeInfo = FORMS[shape] ?? FORMS.round;
  const eyeY = shapeInfo.eyeY;
  const lens = LENSES[glasses] ?? LENSES.none;
  const worn = [].concat(gear).map((name) => GEAR[name]);
  const eyeMarks = lens.hidesEyes ? '' : eyesOf(eyes, look, eyeY);
  const allExtras =
    cheeks && !extras.includes('blush') ? ['blush', ...extras] : extras;
  const from = (table) =>
    allExtras
      .filter((name) => name in table)
      .map((name) =>
        typeof table[name] === 'function' ? table[name](lens) : table[name],
      )
      .join('');
  const mouthEl = shapeInfo.mouthDy
    ? `<g transform="translate(0 ${shapeInfo.mouthDy})">${MOUTHS[mouth]}</g>`
    : MOUTHS[mouth];
  const face =
    worn.map((part) => part.back ?? '').join('') +
    skull(shape, allExtras.includes('flush')) +
    from(SKIN_EXTRAS) +
    (blink ? `<g class="blink">${eyeMarks}</g>` : eyeMarks) +
    brows(brow, eyeY) +
    EYE_X.map((x) => lens.front(x, eyeY)).join('') +
    (typeof lens.bridge === 'function' ? lens.bridge(eyeY) : lens.bridge) +
    mouthEl +
    worn.map((part) => part.front ?? '').join('') +
    from(HEAD_EXTRAS);
  const [px, py] = pivot;
  const zoom =
    body === 'none' ? 'translate(64 64) scale(1.06) translate(-64 -64) ' : '';
  const placed = `<g transform="${zoom}translate(0 ${2 + lift}) translate(${px} ${py}) rotate(${tilt}) scale(${squash[0]} ${squash[1]}) translate(${-px} ${-py})">${face}</g>`;
  return motion ? `<g class="${motion}">${placed}</g>` : placed;
}

export function drawSticker(sticker) {
  const {
    label,
    body = 'doodle',
    hands = [],
    extras = [],
    caption,
    captionColor,
  } = sticker;
  const poses = hands.map((name) => HANDS[name]);
  const drawing =
    extras
      .filter((name) => name in BACK_EXTRAS)
      .map((name) => BACK_EXTRAS[name])
      .join('') +
    poses.map((pose) => pose.back ?? '').join('') +
    BODIES[body] +
    head(sticker) +
    poses.map((pose) => pose.front ?? '').join('') +
    extras
      .filter((name) => name in EXTRAS)
      .map((name) => EXTRAS[name])
      .join('');
  const fitted = caption
    ? `<g transform="translate(64 6) scale(.78) translate(-64 -4)">${drawing}</g>${captionText(caption, captionColor)}`
    : `<g transform="translate(64 64) scale(.9) translate(-64 -64)">${drawing}</g>`;
  const [defs, picture] = gatherDefs(fitted);
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="128" height="128">' +
    (label ? `<title>${escape(caption ?? label)}</title>` : '') +
    `<defs>${DIE_CUT}${defs}</defs>` +
    styles(picture) +
    `<g filter="url(#cut)">${picture}</g>` +
    '</svg>'
  );
}
