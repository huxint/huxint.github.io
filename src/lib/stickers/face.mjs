// Minimalist meme head silhouettes, expressive 1–2 stroke eyes, brows, mouths,
// and comedic eyewear (:cool:, :actually:, :read:). Pure flat paper fills —
// zero shading washes or microscopic specular clutter.

import {
  C,
  LINE,
  at,
  circle,
  dot,
  ellipse,
  heart,
  outline,
  rect,
  shape,
  sparkle,
  stroke,
} from './draw.mjs';

export const FORMS = {
  // Hand-drawn organic dumpling/mochi doodle head (soft cheeks, subtle charm).
  blob: {
    path: 'M64 20C87 19.5 104 33 107 60C109 86 92 103.5 64 103C36 103.5 19 86 21 60C24 33 41 20.5 64 20Z',
    topY: 20,
    eyeX: [47, 81],
    eyeY: 56,
    mouth: [64, 75],
  },
  // Comically squashed flat & wide pancake head (:rofl:, :sob:, :mle:, :derp:).
  squish: {
    path: 'M64 28C94 27 114 40 114 67C114 91 96 102 64 102C32 102 14 91 14 67C14 40 34 29 64 28Z',
    topY: 28,
    eyeX: [44, 84],
    eyeY: 60,
    mouth: [64, 79],
  },
  // Dramatically stretched startled head (:shock:, :tle:).
  tall: {
    path: 'M64 14C85 13.5 100 31 101 61C102 91 86 108 64 108C42 108 26 91 27 61C28 31 43 14.5 64 14Z',
    topY: 14,
    eyeX: [49, 79],
    eyeY: 50,
    mouth: [64, 79],
  },
  // Completely melted flat puddle on the floor (:melt: "麻了").
  puddle: {
    path: 'M12 90C12 75 26 70 33 61C40 48 50 44 64 44C78 44 88 48 95 61C102 70 116 75 116 90C116 99 98 100 84 98.5C74 97.5 70 101 64 101C58 101 54 97.5 44 98.5C30 100 12 99 12 90Z',
    topY: 44,
    eyeX: [48, 80],
    eyeY: 71,
    mouth: [64, 86],
  },
  // Actually split open down the crown with a jagged V-chasm (:crack: "裂开了").
  crack: {
    path: 'M55 21L63 40L72 21C93 23 107 37 108 62C109 87 92 103 64 103C36 103 19 87 20 62C21 37 35 23 55 21Z',
    detail:
      stroke('M63 40L58 51L67 60L62 69', 3.1) +
      shape('M61 13L65.5 9.5L67 16Z', C.paper, 2.5),
    topY: 21,
    eyeX: [42, 86],
    eyeY: 59,
    mouth: [64, 82],
  },
  // Small hunched/deflated bean leaning down in defeat (:poor:, :dead:, :sad:).
  hunch: {
    path: 'M64 26C86 25 103 40 105 66C106 90 90 103 64 103C38 103 22 90 23 66C25 40 42 27 64 26Z',
    topY: 26,
    eyeX: [48, 80],
    eyeY: 61,
    mouth: [64, 79],
  },
  // Horizontal flopped lying-flat doodle on a 1-line floor (:lie_flat: "摆烂").
  slump: {
    path: 'M46 48C65 48 75 56 80 68C94 69 112 72 113 84C114 93 105 96 92 96H34C20 96 14 88 15 73C16 57 28 48 46 48Z',
    detail: stroke('M10 96H118', 3.2) + stroke('M81 81Q92 88 103 83', 3),
    topY: 48,
    eyeX: [35, 57],
    eyeY: 70,
    mouth: [46, 84],
  },
};

export const LENSES = {
  none: { front: () => '', bridge: () => '' },
  round: {
    front: (x, y) => circle(x, y, 11, 'none', 2.8),
    bridge: (eyeX, y) =>
      stroke(
        `M22 ${y - 1}L${eyeX[0] - 11} ${y}M${eyeX[0] + 11} ${y - 1}Q64 ${y - 4} ${eyeX[1] - 11} ${y - 1}M${eyeX[1] + 11} ${y}L106 ${y - 1}`,
        2.8,
      ),
  },
  // Bold deal-with-it sunglasses (:cool:).
  shades: {
    hidesEyes: true,
    front: (x, y) =>
      shape(
        `M${x - 14} ${y - 7}H${x + 14}Q${x + 14} ${y + 9} ${x} ${y + 9}Q${x - 14} ${y + 9} ${x - 14} ${y - 7}Z`,
        C.ink,
        2.6,
      ) + stroke(`M${x - 8} ${y - 3}L${x - 2} ${y + 4.5}`, 2.6, C.white),
    bridge: (_eyeX, y) => stroke(`M21 ${y - 6}H107`, 3.6),
  },
  // Classic anime push-up opaque glare glasses (:actually: ☝️🤓).
  glare: {
    hidesEyes: true,
    front: (x, y) =>
      circle(x, y, 12.5, C.white, 3.2) +
      stroke(
        `M${x - 7} ${y + 5.5}L${x + 5.5} ${y - 7}M${x - 1} ${y + 8.5}L${x + 8} ${y - 0.5}`,
        3.4,
        C.inkSoft,
        0.58,
      ),
    bridge: (eyeX, y) =>
      stroke(
        `M21 ${y - 1.5}L${eyeX[0] - 12.5} ${y - 1}M${eyeX[0] + 12.5} ${y - 1}Q64 ${y - 4} ${eyeX[1] - 12.5} ${y - 1}M${eyeX[1] + 12.5} ${y - 1}L107 ${y - 1.5}`,
        3,
      ),
  },
};

function spiral(x, y, direction) {
  const steps = 18;
  const reach = 8.2;
  let d = '';
  for (let step = 0; step <= steps; step += 1) {
    const t = step / steps;
    const angle = direction * t * 1.65 * 2 * Math.PI;
    const radius = 1 + t * (reach - 1);
    d += `${step ? 'L' : 'M'}${(radius * Math.cos(angle)).toFixed(1)} ${(radius * Math.sin(angle)).toFixed(1)}`;
  }
  return at(x, y, `<g class="spin">${stroke(d, 3)}</g>`);
}

// Expressive minimal meme eyes — bold, flat, immediately legible at 38px.
export const EYES = {
  // Deadpan / 沙雕 crisp solid dot — no microscopic white glare mush!
  dot: ({ x, y, dx, dy }) => dot(x + dx * 0.75, y + dy * 0.75, 4.3),
  // Friendly slightly taller ink bean.
  bean: ({ x, y, dx, dy }) =>
    ellipse(x + dx * 0.75, y + dy * 0.75, 4, 5.2, C.ink, 0),
  // Wide startled O_O ring.
  wide: ({ x, y, dx, dy }) =>
    circle(x, y, 8.4, C.paper, 3.1) + dot(x + dx * 0.55, y + dy * 0.55, 3),
  // 瞳孔地震 pinpoint horror eyes.
  pinpoint: ({ x, y, dx, dy }) =>
    circle(x, y, 9, C.paper, 3.1) + dot(x + dx * 0.4, y + dy * 0.4, 2),
  // 🥺 Big watery pleading eyes (one bold catchlight visible even at 38px).
  plead: ({ x, y, dx, dy }) =>
    dot(x + dx * 0.35, y + dy * 0.35, 7.6) +
    dot(x + dx * 0.35 - 2.3, y + dy * 0.35 - 2.4, 2.8, C.white),
  // Happy ^ ^ arcs.
  happy: ({ x, y }) =>
    stroke(`M${x - 7.5} ${y + 2.5}Q${x} ${y - 7.5} ${x + 7.5} ${y + 2.5}`, 3.8),
  // Explosive > < laugh/sob chevrons.
  joy: ({ x, y, side }) =>
    stroke(
      `M${x + side * 6.5} ${y - 5.5}L${x - side * 5.5} ${y + 0.5}L${x + side * 6.5} ${y + 6}`,
      3.8,
    ),
  // Peaceful closed ◡ ◡ curves.
  closed: ({ x, y }) =>
    stroke(`M${x - 7.5} ${y - 1}Q${x} ${y + 5.8} ${x + 7.5} ${y - 1}`, 3.6),
  // Pure deadpan — — flat line (麻了 / 搬砖 / 犯困).
  line: ({ x, y }) => stroke(`M${x - 7.5} ${y}H${x + 7.5}`, 3.8),
  // 死鱼眼 half-lidded stare (无语 / 摊手 / 摆烂).
  half: ({ x, y, dx, dy }) =>
    `<path d="M${x - 7.2} ${y - 1}A7.2 6.8 0 0 0 ${x + 7.2} ${y - 1}Z" fill="${C.paper}" ${outline(2.8)}/>` +
    dot(x + dx * 0.65, y + dy * 0.35 + 2.2, 2.9) +
    stroke(`M${x - 8.4} ${y - 1}H${x + 8.4}`, 3.5),
  // 经典滑稽 / 吃瓜 / 坏笑 sly crescent extreme side-eye!
  huaji: ({ x, y, dx, dy }) =>
    shape(
      `M${x - 9} ${y + 2}Q${x} ${y - 6.5} ${x + 9} ${y + 2}Q${x} ${y + 4.8} ${x - 9} ${y + 2}Z`,
      C.paper,
      3,
    ) + dot(x + dx * 1.1, y + 0.6 + dy * 0.3, 3),
  // 翻白眼 eye roll.
  roll: ({ x, y }) => circle(x, y, 8.2, C.paper, 3.1) + dot(x, y - 4.4, 3.1),
  // 斗鸡眼 cross-eyed horror.
  cross: ({ x, y, side }) =>
    circle(x, y, 8, C.paper, 3) + dot(x - side * 3.8, y + 0.8, 3.1),
  // 懵逼大小眼 mismatched derp eyes (o O).
  derp: ({ x, y, side }) =>
    circle(x, y, side < 0 ? 6.4 : 9.4, C.paper, 3) +
    dot(
      x + (side < 0 ? -2 : 2.6),
      y + (side < 0 ? -2 : 2.4),
      side < 0 ? 2.3 : 3.5,
    ),
  // 寄了 × × eyes.
  x: ({ x, y }) =>
    stroke(
      `M${x - 5.8} ${y - 5.8}L${x + 5.8} ${y + 5.8}M${x + 5.8} ${y - 5.8}L${x - 5.8} ${y + 5.8}`,
      3.8,
    ),
  spiral: ({ x, y, side }) => spiral(x, y, side),
  heart: ({ x, y }) => at(x, y, heart(C.red, 2.5), ' scale(.96)'),
  star: ({ x, y }) => at(x, y, sparkle(9.5, C.gold)),
  // 暴富搞钱 ¥ ¥ eyes!
  yuan: ({ x, y }) =>
    at(
      x,
      y,
      stroke(
        'M-4.6 -6.2L0 -1L4.6 -6.2M0 -1V6.8M-4.8 1.2H4.8M-4.8 4.4H4.8',
        2.9,
        C.red,
      ),
    ),
};

const BROWS = {
  none: null,
  raised: [-12.5, -14.5],
  high: [-16, -18],
  flat: [-10.5, -10.5],
  sad: [-14.5, -8.5],
  worried: [-16, -8],
  angry: [-6.5, -14],
  fierce: [-5, -16],
  low: [-8.5, -8.5],
};

export function brows(kind, eyeX, eyeY) {
  const pair = Array.isArray(kind) ? kind : [kind, kind];
  return eyeX
    .map((x, index) => {
      const spec = BROWS[pair[index]];
      if (!spec) return '';
      const side = index === 0 ? -1 : 1;
      const [inner, outer] = spec;
      return stroke(
        `M${x - side * 7} ${eyeY + inner}Q${x} ${eyeY + (inner + outer) / 2 - 2} ${x + side * 7.8} ${eyeY + outer}`,
        3.3,
      );
    })
    .join('');
}

// 1–2 stroke meme mouths centred on (0, 0), translated to each form's mouth point.
export const MOUTHS = {
  smile: stroke('M-10 -1Q0 7.5 10 -1', 3.4),
  tiny_smile: stroke('M-6.5 0Q0 4.5 6.5 0', 3.2),
  cat: stroke('M-11 -1Q-5.5 6 0 -1Q5.5 6 11 -1', 3.4),
  // 歪嘴战神 / 滑稽 crooked smirk!
  smirk: stroke('M-10 3Q2 5 11 -3', 3.5) + stroke('M9.5 -6L13 -1.5', 2.6),
  grin:
    shape('M-13 -3Q0 16.5 13 -3Z', C.ink, 3) +
    shape('M-6 6.5Q0 2.5 6 6.5Q0 10.5 -6 6.5Z', C.red, 0),
  big:
    shape('M-16 -4Q0 21 16 -4Z', C.ink, 3.2) +
    shape('M-8 8.5Q0 3.5 8 8.5Q0 13.5 -8 8.5Z', C.red, 0),
  // 流汗黄豆 😅 overly-polite tense smile!
  awkward:
    stroke('M-13 0.5Q0 9.5 13 0.5', 3.4) +
    stroke('M-15 -1.5L-13 2.8M15 -1.5L13 2.8', 2.5),
  flat: stroke('M-10 1H10', 3.4),
  frown: stroke('M-9.5 4.5Q0 -4 9.5 4.5', 3.4),
  pout: stroke('M-5.5 2.5Q0 -1.5 5.5 2.5', 3.3),
  o: ellipse(0, 1.5, 5.2, 6.8, C.ink, 3),
  scream:
    ellipse(0, 2, 9, 11.5, C.ink, 3.2) + ellipse(0, 9.5, 5.5, 2.8, C.red, 0),
  yawn: ellipse(0, 2, 6, 8.5, C.ink, 3),
  wail:
    shape('M-14 8Q0 -10 14 8Z', C.ink, 3) + shape('M-6 7Q0 2.5 6 7Z', C.red, 0),
  wavy: stroke('M-13 1Q-8.5 -3.5 -4 1T5 1T14 1', 3.2),
  // Clean 2-element gritted teeth (no noisy 6-stroke grid).
  grit:
    rect(-13, -4.5, 26, 10.5, 4.5, C.paper, 3.1) +
    stroke('M-12 0.8H12M-4 -4V5.5M4 -4V5.5', 2.4),
  tongue:
    shape('M1 1Q11 0.5 10 8.5Q9 13 3.5 12Q-0.5 11 0.5 4Z', C.red, 2.8) +
    stroke('M-10 -1Q0 6 11 -1', 3.4),
  blep:
    shape('M-6.5 1Q-6.5 16 0 16Q6.5 16 6.5 1Z', C.red, 2.8) +
    stroke('M-12 0.5H12', 3.4) +
    stroke('M0 4V11', 2.4),
  // Classic minimalist "3" pucker kiss!
  kiss: stroke('M-3 -5Q5 -4 4 -0.5Q3 1 -1 1Q4 1.5 4.5 5Q5 8.5 -3 8', 3.3),
  drool:
    ellipse(0, 0, 5, 5.8, C.ink, 2.8) +
    shape('M-2.2 5V14.5Q-2.2 18.5 2.2 14.5V5Z', C.blue, 2.4),
  sly: shape('M-15 -2Q0 14 15 -2Q0 4.5 -15 -2Z', C.paper, 3),
  // Classic ☝️🤓 buck-tooth nerd grin!
  buck:
    rect(-4, 1, 8, 6.5, 1.5, C.paper, 2.6) + stroke('M-11 -1Q0 5 11 -1', 3.3),
  chew: `<g class="chew">${stroke('M-9 1Q-4.5 5 0 1Q4.5 5 9 1', 3.3)}</g>`,
};

export function eyesOf(kind, look, eyeX, eyeY) {
  const pair = Array.isArray(kind) ? kind : [kind, kind];
  const [dx, dy] = look;
  return eyeX
    .map((x, index) =>
      EYES[pair[index]]({
        x,
        y: eyeY,
        side: index === 0 ? -1 : 1,
        dx,
        dy,
      }),
    )
    .join('');
}

export function skull(form, flush = false) {
  return (
    shape(form.path, flush ? C.redSoft : C.paper, LINE.contour) +
    (form.detail ?? '')
  );
}
