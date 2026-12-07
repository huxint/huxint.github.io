// Minimalist noodle-arm gestures, comic meme marks (💢, ||||, 流汗, 灵魂出窍),
// crisp ink-line props, OJ verdict stamps, and CSS motion definitions.

import {
  C,
  GLYPHS,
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
  teardrop,
} from './draw.mjs';

const delayed = (cls, delay, content) =>
  `<g class="${cls}" style="animation-delay:${delay}s">${content}</g>`;

const mirror = (content) =>
  `<g transform="translate(128 0) scale(-1 1)">${content}</g>`;
const both = (content) => content + mirror(content);
const swing = (name, [x, y], content, delay = 0) =>
  at(x, y, delayed(name, delay, at(-x, -y, content)));

const paw = (x, y, r = 6.8) => circle(x, y, r, C.paper, LINE.feature);

// Chunky 2-stroke meme 👍 thumb.
const thumbShape =
  shape(
    'M-9 7C-8 -1 -3 -4 -2 -16C-1 -24 7 -24 7 -15C7 -10 7 -7 11 -6C16 -4 15 9 9 13C3 16 -6 14 -9 9Z',
    C.paper,
    LINE.feature,
  ) + stroke('M7 -1H12M7 5H12', 2.4);

// ── Noodle-Arm Meme Gestures ────────────────────────────────────────────

export const HANDS = {
  thumb: {
    front:
      at(101, 79, delayed('pop', 0, thumbShape)) +
      stroke('M106 37L109 44M115 41L109 46M99 44L105 48', 2.6, C.red),
  },
  thumb_down: {
    front: at(101, 79, thumbShape, ' scale(1 -1)'),
  },
  wave: {
    front: swing(
      'wave',
      [98, 86],
      stroke('M95 88Q110 74 107 52', LINE.feature) +
        paw(107, 49, 7.2) +
        stroke('M115 40Q120 46 118 53', 2.6, C.red),
    ),
  },
  hands_up: {
    front: both(
      swing(
        'quiver',
        [96, 86],
        stroke('M95 88Q112 72 109 46', LINE.feature) + paw(109, 44, 6.8),
      ),
    ),
  },
  cheer: {
    front: both(
      delayed(
        'hop',
        0,
        stroke('M94 86Q112 68 110 38', LINE.feature) + paw(110, 36, 6.8),
      ),
    ),
  },
  taunt: {
    front:
      at(
        109,
        62,
        delayed(
          'wiggle',
          0,
          shape(
            'M-6 6C-9 -2 -5 -10 2 -10C8 -10 10 -2 7 6C4 10 -4 10 -6 6Z',
            C.paper,
            LINE.feature,
          ) + stroke('M-1 -7V-2M3.5 -7V-2', 2.4),
        ),
        ' rotate(15)',
      ) +
      mirror(
        at(
          109,
          62,
          delayed(
            'wiggle',
            -0.18,
            shape(
              'M-6 6C-9 -2 -5 -10 2 -10C8 -10 10 -2 7 6C4 10 -4 10 -6 6Z',
              C.paper,
              LINE.feature,
            ) + stroke('M-1 -7V-2M3.5 -7V-2', 2.4),
          ),
          ' rotate(15)',
        ),
      ),
  },
  // Classic ¯\_(ツ)_/¯ shrug!
  shrug: {
    front: both(
      delayed(
        'shrug',
        0,
        stroke('M95 86Q107 95 113 79', LINE.feature) +
          stroke('M107 79Q114 74 120 79', LINE.feature),
      ),
    ),
  },
  clap: {
    front:
      both(
        at(
          74,
          101,
          delayed(
            'clap',
            0,
            shape(
              'M-5 7C-8 -2 -5 -13 1 -13C7 -13 9 -2 6 7C3 11 -3 11 -5 7Z',
              C.paper,
              LINE.feature,
            ),
          ),
          ' rotate(22)',
        ),
      ) +
      delayed(
        'flash',
        0,
        stroke('M40 87L33 82M88 87L95 82M64 79V73', 2.8, C.red),
      ),
  },
  ok: {
    front: at(
      101,
      83,
      delayed(
        'pop',
        0,
        stroke('M0 -7L-3 -20M5 -6L6 -19M9 -3L14 -14', 3.2) +
          circle(0, 2, 9.5, C.paper, LINE.feature) +
          circle(-1.5, 1.5, 3.6, C.paper, LINE.mark),
      ),
    ),
  },
  // Classic o7 crisp salute!
  salute: {
    front:
      stroke('M32 95Q16 79 20 57', LINE.feature) +
      shape(
        'M18 54L38 45Q43 44 42 49L22 60Q17 59 18 54Z',
        C.paper,
        LINE.feature,
      ),
  },
  // 🙏 Clasped pleading hands.
  pray: {
    front:
      at(
        64,
        96,
        delayed(
          'plead',
          0,
          shape(
            'M0 -17C-3 -16 -9 -3 -9.5 8Q-9.5 13 0 13Q9.5 13 9.5 8C9 -3 3 -16 0 -17Z',
            C.paper,
            LINE.feature,
          ) + stroke('M0 -15V12', 2.5),
        ),
      ) +
      at(40, 91, sparkle(4.8, C.gold)) +
      at(88, 90, sparkle(5.2, C.gold)),
  },
  fist: {
    front:
      delayed(
        'pump',
        0,
        stroke('M36 95Q19 77 24 56', LINE.feature) +
          shape(
            'M15 46C15 38 32 38 33 46C34 55 30 60 23 60C16 60 15 55 15 46Z',
            C.paper,
            LINE.feature,
          ) +
          stroke('M20 47V52M25 46V52M17 54Q24 52 30 54', 2.4),
      ) + stroke('M13 29L9 23M24 25V18M36 28L40 22', 2.8, C.red),
  },
  heart_hands: {
    front:
      at(
        64,
        91,
        delayed(
          'beat',
          0,
          shape(
            'M0 15C-17 4 -15 -10 -7 -10C-3.2 -10 -1 -7 0 -4.5C1 -7 3.2 -10 7 -10C15 -10 17 4 0 15Z',
            C.red,
            3,
          ),
        ),
      ) + stroke('M28 79Q35 94 51 91M100 79Q93 94 77 91', 3.6),
  },
  // 🤔 Classic chin-stroke thinking hand.
  think: {
    front: at(
      82,
      96,
      delayed(
        'tap',
        0,
        shape(
          'M-17 -2Q-7 -5 2 -5L8 -16Q12 -20 15 -15L10 2Q8 10 -4 9Q-16 8 -17 -2Z',
          C.paper,
          LINE.feature,
        ),
      ),
    ),
  },
  shush: {
    front: shape(
      'M60 98V71Q60 66 64 66Q68 66 68 71V98Q68 104 64 104Q60 104 60 98Z',
      C.paper,
      LINE.feature,
    ),
  },
  // 🥺👉👈 Shy poking fingers!
  poke: {
    front: both(
      delayed(
        'tap',
        0,
        shape(
          'M30 96Q38 90 54 92Q60 93 59 98Q58 103 51 102L33 104Q27 102 30 96Z',
          C.paper,
          LINE.feature,
        ),
      ),
    ),
  },
  // Classic WeChat [捂脸] diagonal paw slap across left eye.
  facepalm: {
    front:
      stroke('M33 99Q27 81 36 65', LINE.feature) +
      shape(
        'M31 64C29 50 39 42 48 45C55 47 58 57 54 67C50 75 34 74 31 64Z',
        C.paper,
        LINE.feature,
      ) +
      stroke('M38 49L41 61M45 48L47 60', 2.4),
  },
  // 🫵🤣 Pointing straight at you and laughing!
  point: {
    front:
      stroke('M38 99Q31 90 27 81', LINE.feature) +
      delayed(
        'jab',
        0,
        shape(
          'M28 81L11 71Q6 68 9 63Q12 59 17 62L36 72Q41 76 37 83Q33 87 28 81Z',
          C.paper,
          LINE.feature,
        ),
      ),
  },
  // ☝️🤓 "Actually..." raised index finger!
  finger_up: {
    front: delayed(
      'wag',
      0,
      stroke('M99 93Q109 85 107 72', LINE.feature) +
        shape(
          'M102 72V47Q102 42 107 42Q112 42 112 47V72Q114 79 107 81Q100 80 102 72Z',
          C.paper,
          LINE.feature,
        ),
    ),
  },
  // Frantic blurred paws smashing keyboard (:coding:)!
  smash: {
    front:
      delayed(
        'tap',
        0,
        paw(42, 85, 6.2) + stroke('M34 77L31 72', 2.4, C.inkSoft),
      ) +
      delayed(
        'tap',
        -0.25,
        paw(86, 85, 6.2) + stroke('M94 77L97 72', 2.4, C.inkSoft),
      ),
  },
};

// ── Back Layer (behind head) ────────────────────────────────────────────

export const HEAD_BACK = {
  // Minimal sketchy side tufts for :clown: ("小丑竟是我"), tilts with head.
  clown_tufts:
    shape('M26 42Q12 37 15 51Q9 60 22 64', C.red, LINE.feature) +
    shape('M102 42Q116 37 113 51Q119 60 106 64', C.red, LINE.feature),
};

export const BACK_EXTRAS = {
  // Crisp radial manga shock ticks (:shock:, :rofl:).
  impact: stroke(
    'M13 28L23 34M115 28L105 34M13 88L23 82M115 88L105 82',
    3,
    C.ink,
  ),
  // Vermilion comic burst rays (:woohoo:, :off_work:, :happy:).
  burst: stroke('M24 24L18 15M44 16L42 8M84 16L86 8M104 24L110 15', 3, C.red),
  // Minimal 1-shape cozy pillow curve (:sleep:).
  pillow: shape(
    'M16 93Q64 109 112 93Q112 106 64 109Q16 106 16 93Z',
    C.paper,
    3,
  ),
};

// ── Skin Marks (drawn inside face contour, form-aware) ──────────────────

export const SKIN_EXTRAS = {
  // Signature 2-slash vermilion doodle cheek ticks!
  blush: (form) => {
    const [lx, rx] = form.eyeX;
    const y = form.eyeY + 11;
    return stroke(
      `M${lx - 15} ${y + 2}L${lx - 8} ${y - 1}M${lx - 13} ${y + 6.5}L${lx - 6} ${y + 3.5}M${rx + 8} ${y - 1}L${rx + 15} ${y + 2}M${rx + 6} ${y + 3.5}L${rx + 13} ${y + 6.5}`,
      2.6,
      C.red,
    );
  },
  // Classic 满头黑线 (||||) manga gloom lines!
  gloom: (form) => {
    const top = form.topY + 4;
    const bot = top + 14;
    return stroke(
      `M39 ${top + 1}V${bot}M46 ${top}V${bot + 2}M53 ${top}V${bot}M60 ${top + 1}V${bot - 2}`,
      2.5,
      C.inkSoft,
    );
  },
  eyebags: (form) => {
    const [lx, rx] = form.eyeX;
    const y = form.eyeY + 9.5;
    return stroke(
      `M${lx - 7} ${y}Q${lx} ${y + 3.5} ${lx + 7} ${y}M${rx - 7} ${y}Q${rx} ${y + 3.5} ${rx + 7} ${y}`,
      2.4,
      C.inkSoft,
    );
  },
};

// ── Head-Attached Marks (tilt & bounce with the head, form-aware) ───────

const PUFF =
  'M-8 4A4.5 4.5 0 0 1 -6 -4A6 6 0 0 1 5 -6A5 5 0 0 1 9 3A3.5 3.5 0 0 1 6 7H-5A3.5 3.5 0 0 1 -8 4Z';
const puff = (x, y, scale = 1) =>
  at(x, y, shape(PUFF, C.paper, +(2.4 / scale).toFixed(1)), ` scale(${scale})`);

export const HEAD_EXTRAS = {
  tears_joy:
    at(21, 74, teardrop(), ' rotate(-55) scale(1.05)') +
    at(107, 74, teardrop(), ' rotate(55) scale(1.05)'),
  tears_stream: (form) => {
    const [lx, rx] = form.eyeX;
    const y0 = form.eyeY + 8;
    const y1 = y0 + 24;
    return (
      stroke(
        `M${lx - 2} ${y0}Q${lx - 5} ${y0 + 12} ${lx - 3} ${y1}`,
        5.5,
        C.blue,
      ) +
      stroke(
        `M${rx + 2} ${y0}Q${rx + 5} ${y0 + 12} ${rx + 3} ${y1}`,
        5.5,
        C.blue,
      ) +
      `<g class="drop">${at(lx - 3, y1 + 4, teardrop(), ' scale(.68)')}${at(rx + 3, y1 + 4, teardrop(), ' scale(.68)')}</g>`
    );
  },
  tears_fountain:
    stroke('M37 62Q22 45 12 68M91 62Q106 45 116 68', 7.4, C.ink) +
    stroke('M37 62Q22 45 12 68M91 62Q106 45 116 68', 4.4, C.blue),
  tear: (form) =>
    `<g class="drop">${at(form.eyeX[0] - 6, form.eyeY + 18, teardrop(), ' scale(.72)')}</g>`,
  tear_right: (form) =>
    `<g class="drop">${at(form.eyeX[1] + 6, form.eyeY + 18, teardrop(), ' scale(.72)')}</g>`,
  tears_well: (form) =>
    form.eyeX
      .map((x) =>
        stroke(
          `M${x - 7} ${form.eyeY + 5}Q${x} ${form.eyeY + 10} ${x + 7} ${form.eyeY + 5}`,
          3.6,
          C.blue,
        ),
      )
      .join(''),
  // 流汗黄豆 oversized single sweat drop!
  sweat: `<g class="drop">${at(97, 38, teardrop(), ' scale(1.18)')}</g>`,
  sweat_many: `<g class="drop">${at(21, 40, teardrop(), ' scale(.95)')}${at(107, 36, teardrop(), ' scale(1.08)')}</g>`,
  snot: `<g class="breathe">${circle(52, 74, 7.2, C.paper, 2.6, C.blue)}</g>`,
  clown_nose: (form) => circle(64, form.eyeY + 10, 8, C.red, 3),
  // Iconic anime 💢 anger vein!
  vein: `<g class="pulse">${at(93, 30, stroke('M-8 -3.5Q-3.5 -3.5 -3.5 -8M8 -3.5Q3.5 -3.5 3.5 -8M-8 3.5Q-3.5 3.5 -3.5 8M8 3.5Q3.5 3.5 3.5 8', 3.4, C.red))}</g>`,
  // Sharp steam puffs for :rage: ("红温了")!
  steam:
    delayed('puff', 0, puff(13, 57, 0.85)) +
    delayed('puff', -0.5, puff(115, 57, 0.85)),
  // Minimal vermilion fighting headband (:fist: "加油")!
  headband:
    shape('M23 36Q64 27 105 36L106 44Q64 35 22 44Z', C.red, 2.8) +
    stroke('M105 39L117 32M105 42L116 48', 3.2, C.red),
  halo:
    `<ellipse cx="64" cy="16" rx="18" ry="4.5" fill="none" stroke="${C.ink}" stroke-width="6.4"/>` +
    `<ellipse cx="64" cy="16" rx="18" ry="4.5" fill="none" stroke="${C.gold}" stroke-width="3.2"/>`,
  // 灵魂出窍 tiny 2-stroke ghost floating straight out (:dead: "寄了")!
  soul:
    shape(
      'M84 62C96 58 101 45 103 33A9.5 9.5 0 1 1 119 36C116 48 106 58 84 62Z',
      C.paper,
      2.8,
    ) +
    dot(108, 32, 1.8) +
    dot(114.5, 32.5, 1.8),
  // Minimal 3-element doodle bug sitting snugly on the crown (:bug:)!
  bug_on_head: delayed(
    'wobble',
    0,
    at(
      64,
      21,
      stroke(
        'M-4 -6L-7 -10M4 -6L7 -10M-8 -1H-13M8 -1H13M-7 4L-11 8M7 4L11 8',
        2.5,
      ) +
        ellipse(0, 1.5, 7.5, 8.5, C.paper, 2.8) +
        stroke('M0 -6V9', 2.4),
    ),
  ),
};

// ── Stamps, Floating Marks & Minimal Ink Props ──────────────────────────

// Slightly tilted OJ verdict rubber-stamp pill.
const stamp = (color, text, x = 95, y = 22) => {
  const count = text.length;
  const width = count * 11.5 + 14;
  const scale = count > 2 ? 0.74 : 0.9;
  return at(
    x,
    y,
    rect(-width / 2, -12, width, 24, 6, color, 2.8) +
      [...text]
        .map((glyph, index) =>
          at(
            (index - (count - 1) / 2) * 11.5 * scale,
            0,
            stroke(GLYPHS[glyph], 2.9, C.white),
            ` scale(${scale})`,
          ),
        )
        .join(''),
    ' rotate(7)',
  );
};

const qmark = (x, y, scale, delay, color = C.red) =>
  delayed(
    'float',
    delay,
    at(
      x,
      y,
      stroke('M-4 -6Q-4 -11 0.5 -11Q5 -11 5 -6Q5 -2 0 0V3', 3.4, color) +
        dot(0, 8.5, 2.3, color),
      ` scale(${scale})`,
    ),
  );

// Minimal ink ¥ bill slip for :rich: ("暴富")!
const bill = (x, y, rotation, delay) =>
  delayed(
    'float',
    delay,
    at(
      x,
      y,
      rect(-11, -7, 22, 14, 2, C.paper, 2.6) +
        stroke('M-3.5 -3.5L0 0L3.5 -3.5M0 0V4.5M-3.5 1.5H3.5', 2.2, C.red),
      ` rotate(${rotation})`,
    ),
  );

const ORBIT = { x: 64, y: 18, across: 27, depth: 5.5, steps: 16 };
const STARTS = [0.25, 0.75];
const orbitAt = (turn) => {
  const angle = turn * 2 * Math.PI;
  return [
    +(ORBIT.x - ORBIT.across * Math.cos(angle)).toFixed(1),
    +(ORBIT.y + ORBIT.depth * Math.sin(angle)).toFixed(1),
  ];
};

export const EXTRAS = {
  stamp_ac: stamp(C.green, 'AC'),
  stamp_wa: stamp(C.red, 'WA'),
  stamp_tle: stamp(C.gold, 'TLE'),
  stamp_mle: stamp(C.plum, 'MLE'),
  stamp_lgtm: stamp(C.green, 'LGTM', 92, 22),

  hearts:
    delayed('float', 0, at(102, 24, heart(C.red, 2.5), ' scale(.92)')) +
    delayed('float', -1.2, at(114, 44, heart(C.red, 2.5), ' scale(.58)')),
  sparkles:
    delayed('float', 0, at(103, 24, sparkle(8, C.gold))) +
    delayed('float', -1.1, at(20, 30, sparkle(5.8, C.gold))),
  zzz: [
    [91, 38, 0.72, 0],
    [101, 29, 0.92, -0.8],
    [111, 19, 1.12, -1.6],
  ]
    .map(([x, y, scale, delay]) =>
      delayed(
        'float',
        delay,
        at(x, y, stroke('M-5 -5H5L-5 5H5', 3, C.blue), ` scale(${scale})`),
      ),
    )
    .join(''),
  question: qmark(102, 26, 1.12, 0) + qmark(22, 31, 0.85, -0.8),
  question_one: qmark(106, 32, 1.15, 0, C.ink),
  exclaim:
    delayed(
      'pulse',
      0,
      at(102, 27, stroke('M0 -10V3', 4.2, C.red) + dot(0, 9.5, 2.6, C.red)),
    ) +
    delayed(
      'pulse',
      -0.4,
      at(115, 42, stroke('M0 -7V2', 3.3, C.red) + dot(0, 7.2, 2, C.red)),
    ),
  thought:
    circle(94, 30, 3.2, C.paper, 2.6) + circle(105, 19, 5.2, C.paper, 2.6),
  stars: STARTS.map((start, index) => {
    const [x, y] = orbitAt(start);
    return `<g class="orbit${index}" transform="translate(${x} ${y})">${sparkle(7.2, C.gold)}</g>`;
  }).join(''),
  rain:
    at(
      64,
      21,
      shape(
        'M-23 5A9.5 9.5 0 0 1 -15 -7A12.5 12.5 0 0 1 8 -9A9.5 9.5 0 0 1 24 4A5.5 5.5 0 0 1 20 11H-19A6.5 6.5 0 0 1 -23 5Z',
        C.paper,
        3,
      ),
    ) +
    `<g class="drop">${stroke('M51 36L48 43M64 36L61 43M77 36L74 43', 2.8, C.blue)}</g>`,
  money:
    bill(16, 38, -18, 0) + bill(111, 28, 22, -0.8) + bill(105, 78, -14, -1.6),
  // 提桶跑路 / 火柴人狂奔 speed streaks + kicking noodle legs!
  dash:
    ['M4 49H22', 'M0 64H18', 'M6 79H24']
      .map((d, index) =>
        delayed('streak', -index * 0.17, stroke(d, 3.2, C.ink)),
      )
      .join('') +
    stroke('M51 101Q43 111 33 107M73 101Q85 109 91 101', 3.4) +
    delayed('puff', 0, puff(16, 94, 0.92)) +
    at(22, 34, teardrop(), ' rotate(-68) scale(.95)'),
  // Silent deadpan ... dots (no chunky speech-bubble box!).
  speech_dots: dot(96, 26, 3.2) + dot(106, 26, 3.2) + dot(116, 26, 3.2),
  // Crisp 3-stroke ink lightbulb with gold filament & rays.
  bulb: at(
    101,
    34,
    `<g class="flicker">${stroke('M0 -22V-17M-14 -12L-10 -9M14 -12L10 -9M-18 0H-14M18 0H14', 2.8, C.gold)}</g>` +
      shape(
        'M0 -13C-10 -13 -13 -4 -8 4C-5 8 -4.5 10 -4.5 13H4.5C4.5 10 5 8 8 4C13 -4 10 -13 0 -13Z',
        C.paper,
        3,
      ) +
      stroke('M-4 17H4', 3) +
      stroke('M-3 3L0 -2L3 3', 2.4, C.gold),
  ),
  // Ultra-clean 2-stroke ink magnifying glass centered dead-on the right eye!
  magnifier: swing(
    'scan',
    [110, 88],
    circle(80, 55, 15.5, 'none', 3.8) +
      stroke('M91 66L110 85', 5.2) +
      paw(108, 84, 6.8),
  ),
  // Sleek 4-stroke ink rocket with flickering vermilion flame.
  rocket: at(
    102,
    25,
    `<g class="flicker">${shape('M-4.5 10Q0 24 4.5 10Z', C.red, 2.4)}</g>` +
      shape('M-8 5L-14 14L-7 11Z', C.paper, 2.6) +
      shape('M8 5L14 14L7 11Z', C.paper, 2.6) +
      shape('M0 -20Q9 -9 8 10H-8Q-9 -9 0 -20Z', C.paper, 3) +
      dot(0, -4, 3.2, C.ink),
    ' rotate(36)',
  ),
  // Crisp 2-element ink clock (11:55 midnight overtime!).
  clock: at(
    24,
    24,
    circle(0, 0, 12.5, C.paper, 3) + stroke('M0 0V-7M0 0L-5 -3', 2.6),
  ),
  moon: at(
    104,
    22,
    shape('M5 -12A12.5 12.5 0 1 0 5 12A9.5 9.5 0 1 1 5 -12Z', C.gold, 2.8),
  ),
  broken_heart: at(
    102,
    25,
    heart(C.red, 2.6) + stroke('M0 -7.5L-3 -1.5L2 2L-1 8', 2.6, C.white),
    ' scale(1.3)',
  ),
  // Clean 2-stroke minimalist ink laptop (:coding:).
  laptop:
    shape('M32 89H96L92 111H36Z', C.paper, LINE.feature) +
    stroke('M57 96L52 100L57 104M71 96L76 100L71 104M65.5 95L62.5 105', 2.5),
  // Clean 3-stroke ink coffee mug (:coffee:).
  mug:
    delayed('float', 0, stroke('M95 76Q91 70 95 64', 2.6, C.inkSoft)) +
    delayed('float', -1, stroke('M103 78Q99 72 103 66', 2.6, C.inkSoft)) +
    shape('M108 91H113Q119 91 119 98Q119 105 113 105H108', 'none', 3) +
    rect(85, 85, 23, 25, 4, C.paper, LINE.feature) +
    paw(86, 105, 6.2),
  // Clean 3-stroke ink rice bowl + chopsticks (:eat:).
  bowl:
    shape('M36 93Q36 77 64 77Q92 77 92 93Z', C.paper, 3) +
    stroke('M80 77L101 54M86 79L107 60', 3.1) +
    shape('M31 93H97Q97 112 64 112Q31 112 31 93Z', C.paper, LINE.feature) +
    stroke('M38 100H90', 2.4, C.red),
  // Clean 3-stroke ink bowl of dirt + spoon (:poor: "吃土").
  bowl_dirt:
    shape('M36 93Q40 79 64 81Q88 79 92 93Z', C.paper, 3) +
    stroke('M48 87L53 89M62 85L67 88M76 87L80 89', 2.4, C.inkSoft) +
    stroke('M80 81L102 61', 3.2) +
    shape('M31 93H97Q97 112 64 112Q31 112 31 93Z', C.paper, LINE.feature),
  // Clean 4-stroke ink boba milk tea (:milk_tea:).
  tea:
    paw(93, 101, 6.2) +
    shape('M86 73H106L103 107Q96 111 89 107Z', C.paper, 3) +
    stroke('M83 73H109M98 73L104 52', 3.4) +
    dot(92, 101, 2.4) +
    dot(97, 104, 2.4) +
    dot(100, 99, 2.4),
  // Clean 3-stroke ink mooncake (:mooncake:).
  mooncake:
    paw(92, 103, 6.2) +
    circle(95, 93, 15.5, C.paper, LINE.feature) +
    stroke('M95 84V102M86 93H104', 2.4, C.gold),
  // Clean 3-stroke ink brick (:work: "搬砖").
  brick:
    paw(92, 104, 6.2) +
    at(
      96,
      94,
      rect(-16, -8.5, 32, 17, 2, C.paper, LINE.feature) +
        dot(-8, 0, 2.2) +
        dot(0, 0, 2.2) +
        dot(8, 0, 2.2),
      ' rotate(-12)',
    ),
  // Clean 3-stroke watermelon wedge (:melon: "吃瓜").
  melon:
    paw(93, 104, 6.2) +
    at(
      95,
      89,
      shape('M-19 -4A19 19 0 0 0 19 -4Z', C.red, 3) +
        stroke('M-19 -4A19 19 0 0 0 19 -4', 4.6, C.green) +
        dot(-5, 3, 1.9) +
        dot(4, 4, 1.9),
    ),
  // Clean 3-stroke minimalist open book (:read:).
  book:
    shape('M26 89L64 96L102 89V107L64 113L26 107Z', C.paper, LINE.feature) +
    stroke('M64 96V113', 2.8) +
    stroke('M35 97L55 101M93 97L73 101', 2.4, C.inkSoft),
  // Charming 4-stroke minimalist doodle duck (:duck: "小黄鸭")!
  duck: at(
    97,
    97,
    shape(
      'M-15 4Q-18 -2 -11 0Q-6 -4 1 -2A9 9 0 1 1 16 -5Q19 5 11 12Q-4 16 -15 4Z',
      C.paper,
      3,
    ) +
      shape('M16 -9L25 -6.5L16 -3.5Z', C.red, 2.4) +
      dot(10.5, -10.5, 2),
  ),
};

// ── Motion ──────────────────────────────────────────────────────────────

export const MOTION = {
  blink: [
    '4.8s infinite',
    '0%,90%,100%{transform:scaleY(1)}95%{transform:scaleY(.1)}',
  ],
  shake: [
    '.42s ease-in-out infinite',
    '0%,100%{transform:rotate(0)}25%{transform:rotate(-2.8deg)}75%{transform:rotate(2.8deg)}',
  ],
  bounce: [
    '.68s ease-in-out infinite',
    '0%,100%{transform:translateY(0)}50%{transform:translateY(-3.5px)}',
  ],
  sway: [
    '2.4s ease-in-out infinite',
    '0%,100%{transform:rotate(-3deg)}50%{transform:rotate(3deg)}',
    '50% 100%',
  ],
  wobble: [
    '.88s ease-in-out infinite',
    '0%,100%{transform:rotate(-7deg)}50%{transform:rotate(7deg)}',
  ],
  float: [
    '2.3s ease-out infinite',
    '0%{opacity:0;transform:translateY(5px)}25%,75%{opacity:1}100%{opacity:0;transform:translateY(-9px)}',
  ],
  drop: [
    '1.8s ease-in infinite',
    '0%{opacity:0;transform:translateY(-3px)}20%{opacity:1}100%{opacity:0;transform:translateY(9px)}',
  ],
  pulse: [
    '.75s ease-in-out infinite',
    '0%,100%{transform:scale(1)}50%{transform:scale(1.18)}',
  ],
  breathe: [
    '2.2s ease-in-out infinite',
    '0%,100%{transform:scale(.68)}50%{transform:scale(1.08)}',
  ],
  spin: ['2.4s linear infinite', '100%{transform:rotate(360deg)}', 'pivot'],
  flicker: [
    '.58s ease-in-out infinite',
    '0%,100%{opacity:1;transform:scale(1)}50%{opacity:.7;transform:scale(1.1)}',
    '50% 100%',
  ],
  wave: [
    '.68s ease-in-out infinite',
    '0%,100%{transform:rotate(-10deg)}50%{transform:rotate(6deg)}',
    'pivot',
  ],
  clap: [
    '.68s ease-in-out infinite',
    '0%,100%{transform:rotate(0)}50%{transform:rotate(-10deg)}',
    'pivot',
  ],
  flash: ['.68s ease-in-out infinite', '0%,100%{opacity:0}40%,60%{opacity:1}'],
  pop: [
    '1.6s ease-in-out infinite',
    '0%,60%,100%{transform:scale(1)}75%{transform:scale(1.08)}',
    'pivot',
  ],
  quiver: [
    '.2s linear infinite',
    '0%,100%{transform:rotate(-1.5deg)}50%{transform:rotate(1.5deg)}',
    'pivot',
  ],
  hop: [
    '.68s ease-in-out infinite',
    '0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}',
  ],
  pump: [
    '.68s ease-in-out infinite',
    '0%,100%{transform:translateY(0)}50%{transform:translateY(-4.5px)}',
  ],
  wag: [
    '.5s ease-in-out infinite',
    '0%,100%{transform:rotate(-7deg)}50%{transform:rotate(7deg)}',
    'pivot',
  ],
  shrug: [
    '1.6s ease-in-out infinite',
    '0%,100%{transform:translateY(0)}35%,60%{transform:translateY(-4px)}',
  ],
  plead: [
    '.6s ease-in-out infinite',
    '0%,100%{transform:translateY(0) rotate(0)}50%{transform:translateY(-2.5px) rotate(2deg)}',
    'pivot',
  ],
  jab: [
    '.42s ease-in-out infinite',
    '0%,100%{transform:translateY(0)}50%{transform:translateY(-3.5px)}',
  ],
  beat: [
    '.88s ease-in-out infinite',
    '0%,100%{transform:scale(1)}50%{transform:scale(1.09)}',
    'pivot',
  ],
  puff: [
    '1.2s ease-out infinite',
    '0%{opacity:0;transform:scale(.45)}30%{opacity:1}100%{opacity:0;transform:scale(1.1)}',
  ],
  tap: [
    '.45s ease-in-out infinite',
    '0%,100%{transform:translateY(0)}50%{transform:translateY(-2.5px)}',
  ],
  wiggle: [
    '.36s ease-in-out infinite',
    '0%,100%{transform:rotate(-8deg)}50%{transform:rotate(8deg)}',
    'pivot',
  ],
  chew: [
    '.48s ease-in-out infinite',
    '0%,100%{transform:scaleY(1)}50%{transform:scaleY(1.75)}',
  ],
  munch: [
    '.35s ease-in-out infinite',
    '0%,100%{transform:translateY(0)}50%{transform:translateY(2.5px)}',
  ],
  streak: [
    '.48s linear infinite',
    '0%{opacity:0;transform:translateX(8px)}30%{opacity:1}100%{opacity:0;transform:translateX(-9px)}',
  ],
  scan: [
    '2.2s ease-in-out infinite',
    '0%,100%{transform:rotate(-6deg)}50%{transform:rotate(6deg)}',
    'pivot',
  ],
  ...Object.fromEntries(
    STARTS.map((start, index) => [
      `orbit${index}`,
      [
        '2.5s linear infinite',
        Array.from({ length: ORBIT.steps + 1 }, (_, step) => {
          const [x, y] = orbitAt(start + step / ORBIT.steps);
          return `${+((step * 100) / ORBIT.steps).toFixed(2)}%{transform:translate(${x}px,${y}px)}`;
        }).join(''),
        'pivot',
      ],
    ]),
  ),
};
