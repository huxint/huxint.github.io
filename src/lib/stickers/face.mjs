// Editorial ink-doodle head silhouettes, expressive fountain-pen eyes, brows,
// mouths, and occasional comedic eyewear (:cool: shades, :actually: glare).

import {
  C,
  LINE,
  at,
  dot,
  heart,
  outline,
  shape,
  sparkle,
  stroke,
} from './draw.mjs';

// Charming slightly hand-drawn organic round doodle head (not a mechanical circle).
export const HEAD =
  'M64 18C88.5 17.5 106 34 105 63C104 91.5 87 105.5 63.5 105.5C39.5 105.5 22 90.5 23 62.5C24 34.5 40.5 18.5 64 18Z';

// Melted flat puddle silhouette for :melt: ("麻了").
export const MELT_HEAD =
  'M12 86C12 72.5 25 67.5 31 60.5C37 47.5 48.5 42 64 42C79.5 42 91 47.5 97 60.5C103 67.5 116 72.5 116 86C116 96.5 100 99 86.5 97C78.5 95.8 72.5 101 64 101C55.5 101 49.5 95.8 41.5 97C28 99 12 96.5 12 86Z';

// Squished wide silhouette for :sob:, :derp:, :mle:, :rofl:.
export const SQUISH_HEAD =
  'M64 21C91 20.5 110 36 110 64C110 91.5 92.5 105.5 64 105.5C35.5 105.5 18 91.5 18 64C18 36 37 21.5 64 21Z';

// Stretched startled silhouette for :shock:.
export const TALL_HEAD =
  'M64 14C85.5 13.5 101 31 100 62.5C99 93 84.5 108 63.5 108C42.5 108 27.5 93 28 62.5C28.5 31 42.5 14.5 64 14Z';

export const FORMS = {
  round: {
    path: HEAD,
    wash: 'M98 42C104 54 103 74 92 89C81 101 62 105 42 100C64 102 85 95 94 78C100 66 101 53 98 42Z',
    eyeY: 57,
    mouthDy: 0,
  },
  puddle: {
    path: MELT_HEAD,
    wash: 'M105 74C112 81 112 92 96 95C82 97 66 99 42 96C66 97 92 94 103 86C108 82 108 78 105 74Z',
    eyeY: 69,
    mouthDy: 4,
  },
  squish: {
    path: SQUISH_HEAD,
    wash: 'M103 44C109 56 108 76 96 91C84 102 62 105 40 100C64 102 87 95 97 79C104 68 105 55 103 44Z',
    eyeY: 59,
    mouthDy: 1,
  },
  tall: {
    path: TALL_HEAD,
    wash: 'M94 38C99 52 98 75 88 91C79 103 62 107 45 102C64 104 82 97 90 79C95 66 96 51 94 38Z',
    eyeY: 55,
    mouthDy: 2,
  },
};

export const EYE_X = [47.5, 80.5];
export const EYE_Y = 57;

// Eyewear is kept ONLY for characters whose gag depends on it (:cool:, :actually:).
export const LENSES = {
  none: {
    R: 10,
    front: () => '',
    bridge: '',
  },
  round: {
    R: 12.5,
    front: (x, y) =>
      `<circle cx="${x}" cy="${y}" r="11.5" fill="${C.indigoSoft}" fill-opacity=".18" ${outline(2.4)}/>` +
      `<path d="M${x - 7} ${y - 4.5}Q${x - 4} ${y - 8} ${x - 1} ${y - 8.5}" fill="none" stroke="${C.white}" stroke-width="1.8" stroke-linecap="round" opacity=".75"/>`,
    bridge: (y) =>
      stroke(
        `M24 ${y - 1.5}L36 ${y - 1}M59 ${y - 1}Q64 ${y - 4} 69 ${y - 1}M92 ${y - 1}L104 ${y - 1.5}`,
        2.4,
      ),
  },
  shades: {
    R: 13,
    hidesEyes: true,
    front: (x, y) =>
      `<path d="M${x - 13.5} ${y - 7.5}H${x + 13.5}Q${x + 14} ${y + 9} ${x} ${y + 9}Q${x - 14} ${y + 9} ${x - 13.5} ${y - 7.5}Z" fill="${C.ink}" ${outline(2.6)}/>` +
      `<path d="M${x - 8} ${y - 3.5}L${x - 2} ${y + 4.5}M${x - 2.5} ${y - 3.5}L${x + 1} ${y + 1}" stroke="${C.white}" stroke-width="2.2" stroke-linecap="round" opacity=".82"/>`,
    bridge: (y) =>
      stroke(
        `M24 ${y - 5}L34 ${y - 5.5}M61 ${y - 5.5}Q64 ${y - 7.5} 67 ${y - 5.5}M94 ${y - 5.5}L104 ${y - 5}`,
        3,
      ),
  },
  glare: {
    R: 13,
    hidesEyes: true,
    front: (x, y) =>
      `<circle cx="${x}" cy="${y}" r="12.5" fill="${C.white}" ${outline(2.8)}/>` +
      `<path d="M${x - 8} ${y + 5.5}L${x + 3.5} ${y - 8.5}M${x - 1} ${y + 9}L${x + 8.5} ${y - 2}" stroke="${C.indigoSoft}" stroke-width="3.6" stroke-linecap="round"/>` +
      `<circle cx="${x}" cy="${y}" r="12.5" fill="none" ${outline(2.8)}/>`,
    bridge: (y) =>
      stroke(
        `M24 ${y - 2}L35 ${y - 1.5}M60 ${y - 1.5}Q64 ${y - 4.5} 68 ${y - 1.5}M93 ${y - 1.5}L104 ${y - 2}`,
        2.8,
      ),
  },
};

function spiral(x, y, direction) {
  const steps = 38;
  const reach = 8.4;
  let d = '';
  for (let step = 0; step <= steps; step += 1) {
    const t = step / steps;
    const angle = direction * t * 2.3 * 2 * Math.PI;
    const radius = 0.8 + t * (reach - 0.8);
    d += `${step ? 'L' : 'M'}${(radius * Math.cos(angle)).toFixed(1)} ${(radius * Math.sin(angle)).toFixed(1)}`;
  }
  return at(x, y, `<g class="spin">${stroke(d, 2.5)}</g>`);
}

const dollar = (x, y) =>
  at(
    x,
    y,
    stroke(
      'M3.6 -4.5Q0 -7.5 -3.6 -4.5Q-5 -1.4 0 0Q5 1.4 3.6 4.5Q0 7.5 -3.6 4.5',
      2.6,
      C.pine,
    ) + stroke('M0 -8.5V8.5', 2.1, C.pine),
  );

// Expressive minimal ink eyes: read instantly at 38px inline AND 128px large!
export const EYES = {
  open: ({ x, y, dx, dy }) =>
    `<ellipse cx="${x + dx * 0.7}" cy="${y + dy * 0.7}" rx="4.1" ry="4.9" fill="${C.ink}"/>` +
    dot(x + dx * 0.7 - 1.3, y + dy * 0.7 - 1.7, 1.35, C.white),
  wide: ({ x, y, dx, dy }) =>
    `<circle cx="${x}" cy="${y}" r="8.2" fill="${C.white}" ${outline(2.6)}/>` +
    dot(x + dx * 0.55, y + dy * 0.55, 3, C.ink),
  tiny: ({ x, y, dx, dy }) =>
    `<circle cx="${x}" cy="${y}" r="8.8" fill="${C.white}" ${outline(2.6)}/>` +
    dot(x + dx * 0.4, y + dy * 0.4, 1.9, C.ink),
  // Big glossy pleading doodle eyes!
  big: ({ x, y, dx, dy }) =>
    `<circle cx="${x + dx * 0.4}" cy="${y + dy * 0.4}" r="7.4" fill="${C.ink}"/>` +
    dot(x + dx * 0.4 - 2.3, y + dy * 0.4 - 2.5, 2.6, C.white) +
    dot(x + dx * 0.4 + 2.4, y + dy * 0.4 + 2.5, 1.2, C.white, 0.85),
  happy: ({ x, y }) =>
    stroke(`M${x - 7.5} ${y + 2}Q${x} ${y - 7.5} ${x + 7.5} ${y + 2}`, 3.5),
  joy: ({ x, y, side }) =>
    stroke(
      `M${x + side * 6.8} ${y - 5.5}L${x - side * 5.8} ${y + 0.2}L${x + side * 6.8} ${y + 5.8}`,
      3.5,
    ),
  closed: ({ x, y }) =>
    stroke(`M${x - 7.5} ${y - 0.5}Q${x} ${y + 5.5} ${x + 7.5} ${y - 0.5}`, 3.3),
  heart: ({ x, y }) => at(x, y, heart(), ' scale(.96)'),
  star: ({ x, y }) => at(x, y, sparkle(9.5, C.ochreBright)),
  dollar: ({ x, y }) => dollar(x, y),
  x: ({ x, y }) =>
    stroke(
      `M${x - 5.5} ${y - 5.5}L${x + 5.5} ${y + 5.5}M${x + 5.5} ${y - 5.5}L${x - 5.5} ${y + 5.5}`,
      3.4,
    ),
  spiral: ({ x, y, side }) => spiral(x, y, side),
  cross: ({ x, y, side }) =>
    `<circle cx="${x}" cy="${y}" r="8" fill="${C.white}" ${outline(2.5)}/>` +
    dot(x - side * 3.6, y + 0.8, 3.1, C.ink),
  derp: ({ x, y, side }) =>
    `<circle cx="${x}" cy="${y}" r="${side < 0 ? 7.2 : 9}" fill="${C.white}" ${outline(2.5)}/>` +
    dot(
      x + (side < 0 ? -2.2 : 2.4),
      y + (side < 0 ? -2.4 : 2.4),
      side < 0 ? 2.4 : 3.6,
      C.ink,
    ),
  // Deadpan half-lidded ink eyes (super expressive for speechless / shrug / overtime).
  half: ({ x, y, dx, dy }) =>
    `<path d="M${x - 7.5} ${y - 0.5}A7.5 7 0 0 0 ${x + 7.5} ${y - 0.5}Z" fill="${C.white}" ${outline(2.4)}/>` +
    dot(x + dx * 0.6, y + dy * 0.4 + 2.4, 2.8, C.ink) +
    stroke(`M${x - 8.5} ${y - 0.5}H${x + 8.5}`, 3),
  // Heavy droopy sleepy eyes (for sleepy / melt).
  sleepy: ({ x, y }) =>
    stroke(
      `M${x - 7.8} ${y + 1.5}Q${x} ${y + 4.5} ${x + 7.8} ${y + 1.5}`,
      3.1,
    ) + stroke(`M${x - 5.5} ${y - 2.5}H${x + 5.5}`, 1.7, C.inkSoft, 0.7),
  smug: ({ x, y, dx, dy }) =>
    `<path d="M${x - 7.5} ${y}A7.5 6.8 0 0 0 ${x + 7.5} ${y}Z" fill="${C.white}" ${outline(2.4)}/>` +
    dot(x + dx * 0.7, y + dy * 0.4 + 2.2, 2.9, C.ink) +
    stroke(`M${x - 8.5} ${y - 0.8}Q${x} ${y + 1.2} ${x + 8.5} ${y - 0.8}`, 3.1),
  roll: ({ x, y }) =>
    `<circle cx="${x}" cy="${y}" r="8" fill="${C.white}" ${outline(2.5)}/>` +
    dot(x, y - 4.4, 3, C.ink),
};

// Minimalist expressive ink brow offsets above the eye line.
const BROWS = {
  none: null,
  neutral: null,
  raised: [-12.5, -14.5],
  high: [-16, -17.5],
  flat: [-10.5, -10.5],
  sad: [-14.5, -9],
  worried: [-16, -8],
  angry: [-7, -14],
  fierce: [-5.5, -16],
  low: [-8.5, -8.5],
};

export function brows(kind, eyeY = EYE_Y) {
  const pair = Array.isArray(kind) ? kind : [kind, kind];
  return EYE_X.map((x, index) => {
    const spec = BROWS[pair[index]];
    if (!spec) return '';
    const side = index === 0 ? -1 : 1;
    const [inner, outer] = spec;
    return stroke(
      `M${x - side * 7.2} ${eyeY + inner}Q${x} ${eyeY + (inner + outer) / 2 - 2} ${x + side * 8} ${eyeY + outer}`,
      3.1,
    );
  }).join('');
}

// Expressive editorial doodle mouths (centred around y = 76).
export const MOUTHS = {
  smile: stroke('M54 73.5Q64 81.5 74 73.5', 3.1),
  grin:
    `<path d="M49 71.5Q64 93 79 71.5Z" fill="${C.sealDeep}"/>` +
    `<path d="M51.5 72.5H76.5L75.2 77H52.8Z" fill="${C.white}"/>` +
    `<ellipse cx="64" cy="81.5" rx="6.2" ry="3" fill="${C.sealBright}"/>` +
    stroke('M49 71.5Q64 93 79 71.5Z', 2.8),
  big:
    `<path d="M46 70Q64 96.5 82 70Z" fill="${C.sealDeep}"/>` +
    `<path d="M48.8 71H79.2L78 76H50Z" fill="${C.white}"/>` +
    `<ellipse cx="64" cy="83.5" rx="7.8" ry="3.6" fill="${C.sealBright}"/>` +
    stroke('M46 70Q64 96.5 82 70Z', 2.9),
  o: `<ellipse cx="64" cy="77" rx="5.2" ry="6.8" fill="${C.sealDeep}" ${outline(2.8)}/>`,
  frown: stroke('M54 81Q64 72.5 74 81', 3.1),
  pout: stroke('M58.5 78Q64 74.5 69.5 78', 3),
  gritted:
    `<rect x="49.5" y="71.5" width="29" height="11.5" rx="4.2" fill="${C.white}" ${outline(2.8)}/>` +
    stroke('M57 72V82.5M64 72V82.5M71 72V82.5M50 77.2H78', 1.7),
  smirk:
    stroke('M53 77.5Q63 80 71 76.2Q74.5 74.5 77 70.8', 3) +
    stroke('M78.5 69.5Q79.5 71.5 78.2 73.2', 2.2),
  flat: stroke('M54 77.5H74', 3),
  wavy: stroke('M50 77.5Q54.5 73 59 77.5T68 77.5T77 77.5', 2.9),
  cat: stroke('M52 74Q58 81 64 74Q70 81 76 74', 3),
  tongue:
    shape(
      'M63.5 76.5Q75 75.8 74 84Q73 89.5 66.5 88.5Q62 87.8 63 81.2Z',
      C.sealBright,
      2.4,
    ) + stroke('M53 73.5Q64 81 75 73.5', 3),
  blep:
    stroke('M51 73Q64 81.5 77 73', 3) +
    shape('M57 76.8Q57 94 64 94Q71 94 71 76.8Z', C.sealBright, 2.5) +
    stroke('M64 80.5V89', 1.8),
  grimace:
    `<path d="M47 74.5Q64 69 81 74.5L79 84.5Q64 88 49 84.5Z" fill="${C.white}" ${outline(2.7)}/>` +
    stroke(
      'M55.5 72.5V85.5M64 72V86M72.5 72.5V85.5M48.5 79.5Q64 82.8 79.5 79.5',
      1.7,
    ),
  open:
    `<path d="M53 72.5Q64 91 75 72.5Z" fill="${C.sealDeep}"/>` +
    `<path d="M57.5 82Q64 76 70.5 82Z" fill="${C.sealBright}"/>` +
    stroke('M53 72.5Q64 91 75 72.5Z', 2.7),
  scream:
    `<ellipse cx="64" cy="78" rx="9.5" ry="11.2" fill="${C.sealDeep}" ${outline(2.8)}/>` +
    `<path d="M56.5 84.5Q64 79 71.5 84.5Q64 89 56.5 84.5Z" fill="${C.sealBright}"/>`,
  yawn:
    `<ellipse cx="64" cy="78" rx="6.4" ry="8.8" fill="${C.sealDeep}" ${outline(2.8)}/>` +
    `<ellipse cx="64" cy="83.5" rx="4" ry="2.2" fill="${C.sealBright}"/>`,
  wail:
    `<path d="M47.5 85Q64 66.5 80.5 85Z" fill="${C.sealDeep}"/>` +
    `<path d="M56.5 85Q64 77.5 71.5 85Z" fill="${C.sealBright}"/>` +
    stroke('M47.5 85Q64 66.5 80.5 85Z', 2.8),
  sly:
    `<path d="M46.5 73Q64 92 81.5 73Q64 78.2 46.5 73Z" fill="${C.white}" ${outline(2.7)}/>` +
    stroke('M55.5 76.8V80.8M64 78V83.2M72.5 76.8V80.8', 1.7),
  kiss:
    shape('M57.5 77.5Q64 70.5 70.5 77.5Q64 85 57.5 77.5Z', C.seal, 2.3) +
    stroke('M59 77.5H69', 1.6, C.white),
  drool:
    `<ellipse cx="64" cy="76.5" rx="5.2" ry="6.2" fill="${C.sealDeep}" ${outline(2.7)}/>` +
    shape('M60.2 81.5V92.5Q60.2 96.5 64 92.8V82.5Z', C.indigoBright, 1.8),
  painted:
    `<path d="M46 70Q64 93 82 70Q64 82.5 46 70Z" fill="${C.seal}" opacity=".88"/>` +
    stroke('M56.5 79.5Q64 74.5 71.5 79.5', 2.7),
  chew: `<g class="chew">${stroke('M54.5 77Q59.2 81 64 77Q68.8 81 73.5 77', 2.9)}</g>`,
};

export function eyesOf(kind, look, eyeY = EYE_Y) {
  const pair = Array.isArray(kind) ? kind : [kind, kind];
  const [dx, dy] = look;
  return EYE_X.map((x, index) =>
    EYES[pair[index]]({
      x,
      y: eyeY,
      side: index === 0 ? -1 : 1,
      dx,
      dy,
    }),
  ).join('');
}

// Draws the editorial paper-ink head with subtle lower-right ink-wash shading.
export function skull(formName = 'round', flush = false) {
  const form = FORMS[formName] ?? FORMS.round;
  const baseFill = flush ? C.sealSoft : C.paper;
  return (
    `<path d="${form.path}" fill="${baseFill}"/>` +
    `<path d="${form.wash}" fill="${flush ? '#eebfb0' : C.wash}" opacity=".75"/>` +
    `<path d="${form.path}" fill="none" ${outline(LINE.head)}/>`
  );
}
