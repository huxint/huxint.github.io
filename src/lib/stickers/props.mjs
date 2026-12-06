// Editorial ink-doodle accessories, effortless 2-3 stroke mitten gestures
// (zero uncanny 5-finger hands!), props, vermilion accents, and motion.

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
  pinned,
  rect,
  shape,
  sparkle,
  stroke,
  teardrop,
} from './draw.mjs';
import { EYE_X, EYE_Y, HEAD } from './face.mjs';

const delayed = (cls, delay, content) =>
  `<g class="${cls}" style="animation-delay:${delay}s">${content}</g>`;

// ── Minimalist Doodle Bodies (lightweight, airy — never a heavy bust) ───

const COLLAR = 'M27 117C29 107 44 103 64 103C84 103 99 107 101 117';

export const BODIES = {
  // Default: breezy minimal 2-stroke shoulder suggestion tucked cleanly behind the head rim.
  none: '',
  doodle:
    stroke('M42 98Q30 105 28 115', 3.1) + stroke('M86 98Q98 105 100 115', 3.1),
  tee:
    shape(`${COLLAR}Z`, C.sealSoft, LINE.form) +
    stroke('M50 103Q64 111.5 78 103', 2.6),
  suit:
    shape(`${COLLAR}Z`, C.slate, LINE.form) +
    shape('M52 103L64 117L76 103Z', C.paper, LINE.detail) +
    shape('M64 105L61 109.5L64 117L67 109.5Z', C.seal, LINE.fine),
  pajama:
    shape(`${COLLAR}Z`, C.indigoSoft, LINE.form) +
    stroke(
      'M44 105V116M56 104V116M72 104V116M84 105V116',
      1.8,
      C.indigo,
      0.55,
    ) +
    stroke('M50 103.5Q64 110 78 103.5', 2.5),
};

// ── Headgear ────────────────────────────────────────────────────────────

export const GEAR = {
  headphones: {
    front:
      stroke('M21 62C17 29 38 11 64 11C90 11 111 29 107 62', 6.4, C.ink) +
      stroke('M21 62C17 29 38 11 64 11C90 11 111 29 107 62', 3.4, C.seal) +
      rect(11.5, 49, 13.5, 24, 6.5, C.seal, LINE.part) +
      rect(103, 49, 13.5, 24, 6.5, C.seal, LINE.part) +
      stroke('M16 54V66M112 54V66', 1.8, C.white, 0.65),
  },
  cap: {
    front:
      shape(
        'M26 36C25 18 42 11 64 11C86 11 103 18 102 36Z',
        C.indigoSoft,
        LINE.form,
      ) +
      shape(
        'M21 37Q64 28 107 37Q98 44.5 64 44.5Q30 44.5 21 37Z',
        C.indigo,
        LINE.form,
      ) +
      circle(64, 11.5, 3, C.indigo, LINE.detail),
  },
  nightcap: {
    front:
      shape(
        'M83 14C100 10 114 26 112 48L101 45C103 33 96 24 83 26Z',
        C.indigo,
        LINE.form,
      ) +
      shape(
        'M26 37C25 19 42 11 64 11C86 11 103 19 102 37Z',
        C.indigo,
        LINE.form,
      ) +
      circle(110, 50, 6.5, C.paper, LINE.part) +
      shape('M24 33Q64 25 104 33V41Q64 33 24 41Z', C.paper, LINE.part) +
      at(60, 21, sparkle(4.2, C.ochreBright)),
  },
  hardhat: {
    front:
      shape(
        'M26 36C26 17 42 10 64 10C86 10 102 17 102 36Z',
        C.ochreBright,
        LINE.form,
      ) +
      rect(57, 10, 14, 26, 2, C.ochre, LINE.detail) +
      shape(
        'M18 35.5H110Q113 35.5 113 39Q113 42.5 110 42.5H18Q15 42.5 15 39Q15 35.5 18 35.5Z',
        C.ochre,
        LINE.form,
      ),
  },
  headband: {
    front:
      shape('M26 35Q64 26 102 35L103.5 46Q64 37 24.5 46Z', C.seal, LINE.part) +
      stroke('M26 40.5Q64 31.5 102 40.5', 2.4, C.paper),
  },
  tophat: {
    front:
      shape('M43 34L45 7H83L85 34Z', C.ink, LINE.form) +
      `<rect x="44.5" y="24.5" width="39" height="6.8" fill="${C.ochreBright}"/>` +
      ellipse(64, 34.5, 36, 6.2, C.ink, LINE.form),
  },
  clown_wig: {
    back:
      circle(22, 50, 12.5, C.seal, LINE.form) +
      circle(106, 50, 12.5, C.seal, LINE.form),
    front:
      circle(43, 21, 7.2, C.seal, LINE.part) +
      circle(85, 21, 7.2, C.seal, LINE.part) +
      circle(64, 16, 7.8, C.seal, LINE.part),
  },
  halo: {
    front:
      `<ellipse cx="64" cy="9" rx="19" ry="5" fill="none" stroke="${C.ink}" stroke-width="6.5"/>` +
      `<ellipse cx="64" cy="9" rx="19" ry="5" fill="none" stroke="${C.ochreBright}" stroke-width="3.2"/>`,
  },
};

// ── Effortless Doodle Mitten Gestures (ZERO awkward 5-finger limbs!) ────

const mirror = (content) =>
  `<g transform="translate(128 0) scale(-1 1)">${content}</g>`;
const both = (content) => content + mirror(content);
const swing = (name, [x, y], content, delay = 0) =>
  at(x, y, delayed(name, delay, at(-x, -y, content)));

// Chunky breezy 3-stroke doodle mitten-thumb.
const doodleThumb =
  shape(
    'M-10 8C-9 -1 -3 -5 -2 -17C-1.5 -25 6 -25 7 -17C7.5 -12 7 -8 11 -7C17 -5 16 9 10 14C4 18 -6 16 -10 11Z',
    C.paper,
    LINE.form,
  ) + stroke('M7 -2H13M7 4H13', 2.2);

// Soft rounded doodle mitten paw (used for holding props, waving, cheering).
const mitten = (r = 8.5) => circle(0, 0, r, C.paper, LINE.form);

export const hold = (x = 96, y = 104) => at(x, y, mitten(8));

export const HANDS = {
  thumb: {
    front:
      at(100, 82, delayed('pop', 0, doodleThumb)) +
      stroke('M106 34L110 42M116 38L109 44M100 42L107 46', 2.5, C.seal),
  },
  thumb_down: {
    front: at(101, 78, doodleThumb, ' scale(1 -1)'),
  },
  wave: {
    front: swing(
      'wave',
      [102, 88],
      stroke('M98 92Q110 78 106 60', 3.4) +
        shape(
          'M97 56C95 45 103 40 109 45C114 49 116 58 109 64C103 68 98 63 97 56Z',
          C.paper,
          LINE.form,
        ) +
        stroke('M114 41Q119 46 117 52M119 45Q122 50 120 55', 2.2, C.seal),
    ),
  },
  hands_up: {
    front: both(
      swing(
        'quiver',
        [100, 92],
        stroke('M98 94Q114 78 110 52', 3.4) +
          shape(
            'M103 48C103 39 114 39 116 48C117 55 113 61 107 60C102 59 102 53 103 48Z',
            C.paper,
            LINE.form,
          ),
      ),
    ),
  },
  cheer: {
    front: both(
      delayed(
        'hop',
        0,
        stroke('M96 90Q115 72 110 42', 3.4) +
          circle(109, 41, 8.5, C.paper, LINE.form),
      ),
    ),
  },
  taunt: {
    front:
      at(
        108,
        66,
        delayed(
          'wiggle',
          0,
          shape(
            'M-7 6C-10 -2 -6 -11 2 -11C9 -11 12 -2 8 6C5 11 -4 11 -7 6Z',
            C.paper,
            LINE.form,
          ) + stroke('M-2 -8V-2M3 -8V-2', 2),
        ),
        ' rotate(16)',
      ) +
      mirror(
        at(
          108,
          66,
          delayed(
            'wiggle',
            -0.18,
            shape(
              'M-7 6C-10 -2 -6 -11 2 -11C9 -11 12 -2 8 6C5 11 -4 11 -7 6Z',
              C.paper,
              LINE.form,
            ) + stroke('M-2 -8V-2M3 -8V-2', 2),
          ),
          ' rotate(16)',
        ),
      ),
  },
  shrug: {
    front: both(
      delayed(
        'shrug',
        0,
        stroke('M96 94Q108 98 113 86', 3.4) +
          shape(
            'M105 84Q114 76 121 82Q120 91 111 91Q105 90 105 84Z',
            C.paper,
            LINE.form,
          ),
      ),
    ),
  },
  clap: {
    front:
      both(
        at(
          74,
          104,
          delayed(
            'clap',
            0,
            shape(
              'M-5 8C-9 -2 -6 -14 1 -14C7 -14 10 -2 6 8C3 12 -3 12 -5 8Z',
              C.paper,
              LINE.form,
            ),
          ),
          ' rotate(22)',
        ),
      ) +
      delayed(
        'flash',
        0,
        stroke('M38 90L31 85M90 90L97 85M64 81V75', 2.6, C.seal),
      ),
  },
  ok: {
    front: at(
      100,
      86,
      delayed(
        'pop',
        0,
        // Playful minimal OK doodle: crisp ring + 3 breezy finger arcs!
        stroke('M0 -7L-3 -22M5 -6L6 -21M9 -3L14 -16', 3.1) +
          circle(0, 2, 10.5, C.paper, LINE.form) +
          circle(-2, 1, 4.2, C.paper, LINE.detail),
      ),
    ),
  },
  salute: {
    front:
      stroke('M33 100Q14 83 18 59', 3.4) +
      shape(
        'M16 55L36 45Q41 44 41 49Q40 54 35 55L18 62Q13 60 16 55Z',
        C.paper,
        LINE.form,
      ),
  },
  pray: {
    front:
      at(
        64,
        98,
        delayed(
          'plead',
          0,
          shape(
            'M0 -18C-3 -17 -9 -3 -10 8Q-10 14 0 14Q10 14 10 8C9 -3 3 -17 0 -18Z',
            C.paper,
            LINE.form,
          ) + stroke('M0 -16V13', 2.3),
        ),
      ) +
      at(38, 92, sparkle(5, C.ochreBright)) +
      at(90, 90, sparkle(5.5, C.ochreBright)),
  },
  fist: {
    front:
      delayed(
        'pump',
        0,
        stroke('M34 99Q14 78 20 57', 3.4) +
          shape(
            'M10 47C10 38 28 38 29 47C30 56 26 62 19 62C12 62 10 56 10 47Z',
            C.paper,
            LINE.form,
          ) +
          stroke('M15 47V52M20 46V52M25 47V52M12 54Q20 52 26 55', 2.1),
      ) + stroke('M8 28L3 22M20 24V16M33 27L37 21', 2.6, C.seal),
  },
  // Two fluid ink arms hugging a hand-stamped vermilion heart!
  heart_hands: {
    front:
      at(
        64,
        93,
        delayed(
          'beat',
          0,
          `<path d="M0 16C-18 4 -16 -10 -7.5 -10C-3.5 -10 -1 -7 0 -4.5C1 -7 3.5 -10 7.5 -10C16 -10 18 4 0 16Z" fill="${C.seal}" ${outline(2.8)}/>` +
            `<path d="M-8.5 -4Q-5.5 -6.5 -3.5 -4.5" fill="none" stroke="${C.white}" stroke-width="1.8" stroke-linecap="round" opacity=".75"/>`,
        ),
      ) + stroke('M27 80Q34 96 51 92M101 80Q94 96 77 92', 3.5),
  },
  think: {
    front: at(
      84,
      98,
      delayed(
        'tap',
        0,
        shape(
          'M-18 -2Q-8 -5 2 -5L8 -17Q12 -21 15 -16L10 2Q8 10 -4 9Q-17 8 -18 -2Z',
          C.paper,
          LINE.form,
        ),
      ),
    ),
  },
  shush: {
    front: shape(
      'M60 98V73Q60 67 64 67Q68 67 68 73V98Q68 105 64 105Q60 105 60 98Z',
      C.paper,
      LINE.form,
    ),
  },
  // Cute shy 👉👈 doodle nubs!
  poke: {
    front: both(
      delayed(
        'tap',
        0,
        shape(
          'M30 98Q38 92 54 94Q60 95 59 100Q58 105 51 104L33 106Q27 104 30 98Z',
          C.paper,
          LINE.form,
        ),
      ),
    ),
  },
  facepalm: {
    front:
      stroke('M33 102Q27 83 37 67', 3.4) +
      shape(
        'M32 66C30 52 40 43 49 46C56 48 59 58 55 68C51 77 35 76 32 66Z',
        C.paper,
        LINE.form,
      ) +
      stroke('M39 50L42 62M46 49L48 61', 2.1),
  },
  point: {
    front:
      stroke('M38 104Q30 94 26 84', 3.3) +
      delayed(
        'jab',
        0,
        shape(
          'M28 84L10 74Q5 71 8 66Q11 62 16 65L35 74Q41 79 37 86Q33 90 28 84Z',
          C.paper,
          LINE.form,
        ),
      ),
  },
  finger_up: {
    front: delayed(
      'wag',
      0,
      stroke('M102 98Q112 88 108 72', 3.3) +
        shape(
          'M103 74V49Q103 43 108 43Q113 43 113 49V73Q115 80 108 82Q101 81 103 74Z',
          C.paper,
          LINE.form,
        ),
    ),
  },
};

// ── Badges, Props & Editorial Print Effects ─────────────────────────────

const badge = (color, text, x = 96, y = 24) => {
  const count = text.length;
  const width = count * 12.5 + 14;
  const scale = count > 2 ? 0.78 : 0.96;
  return at(
    x,
    y,
    `<rect x="${-width / 2}" y="-13" width="${width}" height="26" rx="13" fill="${color}" stroke="${C.ink}" stroke-width="2.4"/>` +
      [...text]
        .map((glyph, index) =>
          at(
            (index - (count - 1) / 2) * 12 * scale,
            0,
            stroke(GLYPHS[glyph], 2.8, C.white),
            ` scale(${scale})`,
          ),
        )
        .join(''),
  );
};

const qmark = (x, y, scale, delay) =>
  delayed(
    'float',
    delay,
    at(
      x,
      y,
      pinned('M-4 -6Q-4 -11 0 -11Q5 -11 5 -6Q5 -2 0 0V3', 3.1, C.indigo) +
        `<circle cy="8" r="2.3" fill="${C.indigo}" stroke="${C.white}" stroke-width="1.6"/>`,
      ` scale(${scale})`,
    ),
  );

const bill = (x, y, rotation, delay) =>
  delayed(
    'float',
    delay,
    at(
      x,
      y,
      rect(-10, -6, 20, 12, 2, C.pineSoft, LINE.detail) +
        circle(0, 0, 3, C.pine, 1.5),
      ` rotate(${rotation})`,
    ),
  );

const CONFETTI = [
  [36, 16, 20, C.seal, 0],
  [50, 11, -30, C.indigo, 1],
  [64, 9, 50, C.pine, 0],
  [78, 12, 40, C.ochreBright, 1],
  [92, 16, -20, C.pine, 0],
  [44, 26, 70, C.ochreBright, 0],
  [84, 25, -60, C.seal, 1],
];

const flame = (x, y, scale, delay) =>
  delayed(
    'flicker',
    delay,
    at(
      x,
      y,
      shape(
        'M0 12C-11 6 -9 -6 -2 -13C-2 -5 6 -5 4 -15C15 -5 13 6 0 12Z',
        C.sealBright,
        LINE.detail,
      ) +
        `<path d="M0 9.5C-4.5 6 -3.5 0 0 -4C1 0 4.5 0 3.5 6C2.5 8.5 1 9.5 0 9.5Z" fill="${C.ochreBright}"/>`,
      ` scale(${scale})`,
    ),
  );

const PUFF =
  'M-8 4A4.5 4.5 0 0 1 -6 -4A6 6 0 0 1 5 -6A5 5 0 0 1 9 3A3.5 3.5 0 0 1 6 7H-5A3.5 3.5 0 0 1 -8 4Z';
const puff = (x, y, scale = 1) =>
  at(x, y, shape(PUFF, C.white, 2.1 / scale), ` scale(${scale})`);

const ORBIT = { x: 64, y: 16, across: 29, depth: 6.5, steps: 16 };
const STARTS = [0.25, 0.25 + 1 / 3, 0.25 + 2 / 3];
const orbitAt = (turn) => {
  const angle = turn * 2 * Math.PI;
  return [
    +(ORBIT.x - ORBIT.across * Math.cos(angle)).toFixed(1),
    +(ORBIT.y + ORBIT.depth * Math.sin(angle)).toFixed(1),
  ];
};

export const BACK_EXTRAS = {
  pillow: rect(-2, 22, 62, 84, 22, C.paper, LINE.form),
};

// Drawn inside the head contour (cheek brush dabs, heat wash, tired eyebags).
export const SKIN_EXTRAS = {
  // Signature vermilion ink-brush cheek dabs!
  blush: stroke(
    'M33 69L41 66M34 73.5L42 70.5M86 66L94 69M85 70.5L93 73.5',
    2.5,
    C.seal,
    0.78,
  ),
  flush:
    `<path d="M30 41Q64 25 98 41" fill="none" stroke="${C.seal}" stroke-width="14" stroke-linecap="round" opacity=".28"/>` +
    stroke('M33 68L41 65M87 65L95 68', 2.4, C.seal, 0.65),
  eyebags: () =>
    EYE_X.map((x) =>
      stroke(
        `M${x - 7} ${EYE_Y + 9.5}Q${x} ${EYE_Y + 13} ${x + 7} ${EYE_Y + 9.5}`,
        2,
        C.inkSoft,
        0.75,
      ),
    ).join(''),
};

export const HEAD_EXTRAS = {
  tears_joy:
    at(23, 76, teardrop(), ' rotate(-55) scale(1.05)') +
    at(105, 76, teardrop(), ' rotate(55) scale(1.05)'),
  tears_stream:
    stroke('M46 66Q42 78 44 89', 5.2, C.indigoBright) +
    stroke('M82 66Q86 78 84 89', 5.2, C.indigoBright) +
    `<g class="drop">${at(44, 94, teardrop(), ' scale(.7)')}${at(84, 94, teardrop(), ' scale(.7)')}</g>`,
  tears_fountain: () =>
    ['M37 62Q23 44 11 63', 'M91 62Q105 44 117 63']
      .map((d) => stroke(d, 7.6, C.ink) + stroke(d, 4.4, C.indigoBright))
      .join('') +
    `<g class="drop">${at(11, 71, teardrop(), ' scale(.8)')}${at(117, 71, teardrop(), ' scale(.8)')}</g>`,
  tear: () =>
    stroke('M40 66Q37 74 39 81', 4, C.indigoBright) +
    `<g class="drop">${at(39, 86, teardrop(), ' scale(.62)')}</g>`,
  tears_well: () =>
    EYE_X.map(
      (x) =>
        `<path d="M${x - 7} ${EYE_Y + 4}Q${x} ${EYE_Y + 9} ${x + 7} ${EYE_Y + 4}" fill="none" stroke="${C.indigoBright}" stroke-width="3.6" stroke-linecap="round"/>` +
        dot(x + 3.5, EYE_Y + 6.5, 1.2, C.white),
    ).join(''),
  sweat: `<g class="drop">${at(95, 40, teardrop(), ' scale(1.1)')}</g>`,
  sweat_many: `<g class="drop">${at(22, 42, teardrop(), ' scale(.95)')}${at(106, 38, teardrop(), ' scale(1.05)')}${at(100, 60, teardrop(), ' scale(.75)')}</g>`,
  snot: `<g class="breathe">${circle(51, 74, 7, C.indigoSoft, LINE.detail)}${dot(48.8, 71.5, 1.5, C.white)}</g>`,
  clown_nose:
    circle(64, 66.5, 8.2, C.seal, LINE.part) + dot(61.4, 63.8, 2, C.white),
  crack:
    stroke('M63 18L56 35L68 47L55 62L67 74L57 88L65 100L61 105', 4.6, C.white) +
    stroke('M63 18L56 35L68 47L55 62L67 74L57 88L65 100L61 105', 2.4),
  veins: `<g class="pulse">${at(93, 30, ['M-9 -4Q-4 -4 -4 -9', 'M9 -4Q4 -4 4 -9', 'M-9 4Q-4 4 -4 9', 'M9 4Q4 4 4 9'].map((d) => pinned(d, 3.1, C.seal)).join(''))}</g>`,
  steam:
    delayed('puff', 0, puff(13, 62, 0.8) + puff(6, 50, 1.05)) +
    delayed('puff', -0.5, puff(115, 62, 0.8) + puff(122, 50, 1.05)),
  snort: puff(46, 73, 0.52) + puff(82, 68, 0.48),
  soul:
    shape(
      'M77 82C91 79 99 66 101 48C101 42 102 36 104 32A10 10 0 1 1 120 35C118 46 111 53 107 61C99 75 90 82 77 82Z',
      C.white,
      LINE.part,
    ) +
    dot(109, 31, 1.5) +
    dot(115.5, 31.5, 1.5) +
    ellipse(112, 36.5, 1.7, 2.1, C.ink, 0),
};

const CUP = 'M86 76L106 76L103 111Q96 115 89 111Z';

export const EXTRAS = {
  badge_ac: badge(C.pine, 'AC'),
  badge_wa: badge(C.seal, 'WA'),
  badge_tle: badge(C.ochre, 'TLE'),
  badge_mle: badge(C.plum, 'MLE'),
  badge_lgtm: badge(C.pine, 'LGTM', 94, 24),
  hearts:
    delayed('float', 0, at(101, 24, heart(), ' scale(.9)')) +
    delayed('float', -1.2, at(115, 45, heart(C.sealBright), ' scale(.6)')),
  sparkles:
    delayed('float', 0, at(103, 24, sparkle(8))) +
    delayed('float', -1, at(19, 30, sparkle(6))) +
    delayed('float', -1.8, at(112, 64, sparkle(5))),
  zzz: [
    [90, 40, 0.75, 0],
    [100, 31, 0.95, -0.8],
    [110, 21, 1.15, -1.6],
  ]
    .map(([x, y, scale, delay]) =>
      delayed(
        'float',
        delay,
        at(x, y, pinned('M-5 -5H5L-5 5H5', 2.7, C.indigo), ` scale(${scale})`),
      ),
    )
    .join(''),
  question:
    qmark(100, 26, 1.15, 0) +
    qmark(114, 46, 0.78, -1.1) +
    qmark(22, 30, 0.88, -0.6),
  exclaim:
    delayed(
      'pulse',
      0,
      at(100, 28, pinned('M0 -10V3', 4.1, C.seal) + dot(0, 9, 2.5, C.seal)),
    ) +
    delayed(
      'pulse',
      -0.4,
      at(115, 44, pinned('M0 -7V2', 3.2, C.seal) + dot(0, 7, 1.9, C.seal)),
    ),
  thought:
    circle(90, 34, 2.8, C.paper, LINE.detail) +
    circle(98, 25, 4, C.paper, LINE.detail) +
    circle(110, 12, 6.2, C.paper, LINE.detail),
  stars: STARTS.map((start, index) => {
    const [x, y] = orbitAt(start);
    return `<g class="orbit${index}" transform="translate(${x} ${y})">${sparkle(7, C.ochreBright)}</g>`;
  }).join(''),
  rain:
    at(
      64,
      20,
      shape(
        'M-25 6A10 10 0 0 1 -17 -8A13.5 13.5 0 0 1 8 -10A10.5 10.5 0 0 1 27 4A6 6 0 0 1 23 12H-21A7.5 7.5 0 0 1 -25 6Z',
        C.slateSoft,
        LINE.part,
      ),
    ) +
    `<g class="drop">${[-14, 0, 14].map((x) => stroke(`M${64 + x} 35V42`, 2.6, C.indigoBright)).join('')}</g>`,
  flames:
    flame(44, 28, 0.78, 0) + flame(64, 22, 1, -0.3) + flame(84, 28, 0.78, -0.6),
  money:
    bill(15, 40, -20, 0) + bill(111, 30, 25, -0.8) + bill(104, 78, -15, -1.6),
  confetti: CONFETTI.map(([x, y, rotation, color, big]) =>
    at(
      x,
      y,
      `<rect x="-4" y="-2.4" width="${big ? 9 : 7}" height="4.8" rx="1.2" fill="${color}" stroke="${C.ink}" stroke-width="1.4"/>`,
      ` rotate(${rotation})`,
    ),
  ).join(''),
  blanket:
    shape(
      'M70 34H118Q126 34 126 44V96Q126 106 118 106H70Z',
      C.indigoSoft,
      LINE.form,
    ) +
    stroke('M88 54H122M88 70H122M88 86H122', 2.2, C.indigo, 0.55) +
    shape('M66 32H80V108H66Q62 70 66 32Z', C.paper, LINE.part),
  dash:
    ['M2 52H22', 'M-2 66H18', 'M4 80H24']
      .map((d, index) =>
        delayed('streak', -index * 0.17, stroke(d, 3, C.inkSoft)),
      )
      .join('') +
    delayed('puff', 0, puff(18, 96, 1.05)) +
    delayed('puff', -0.6, puff(6, 88, 0.78)) +
    at(24, 34, teardrop(), ' rotate(-70)') +
    at(12, 42, teardrop(), ' rotate(-70) scale(.68)'),
  speech_dots: at(
    94,
    24,
    shape(
      'M-18 -12H18Q25 -12 25 -4V6Q25 14 18 14H-4L-12 22V14H-18Q-25 14 -25 6V-4Q-25 -12 -18 -12Z',
      C.paper,
      LINE.part,
    ) +
      dot(-10, 1, 2.5) +
      dot(0, 1, 2.5) +
      dot(10, 1, 2.5),
  ),
  bulb: at(
    96,
    32,
    `<g class="flicker">${stroke('M0 -25V-20M-16 -15L-12 -12M16 -15L12 -12M-21 0H-17M21 0H17', 2.5, C.ochre)}</g>` +
      shape(
        'M0 -14C-11 -14 -14 -4 -9 4C-6 8 -5 10 -5 13H5C5 10 6 8 9 4C14 -4 11 -14 0 -14Z',
        C.ochreSoft,
        LINE.part,
      ) +
      rect(-5, 13, 10, 6.5, 2, C.slateSoft, LINE.detail) +
      stroke('M-3 4L0 -2L3 4', 2, C.seal),
  ),
  magnifier: swing(
    'scan',
    [110, 92],
    at(
      82,
      58,
      `<circle r="16.5" fill="${C.indigoSoft}" fill-opacity=".42" ${outline(5.8)}/>` +
        `<circle r="16.5" fill="none" stroke="${C.brown}" stroke-width="2.6"/>` +
        stroke('M-9 -7Q-5 -11 1 -11.5', 2, C.white, 0.85) +
        stroke('M12 12L30 30', 6.8) +
        stroke('M12 12L30 30', 3.4, C.brown),
    ) + hold(110, 92),
  ),
  bug: delayed(
    'wobble',
    0,
    at(
      64,
      20,
      stroke(
        'M-5 -7L-8 -12M5 -7L8 -12M-8 -2H-14M8 -2H14M-7 4L-12 9M7 4L12 9',
        2.1,
      ) +
        ellipse(0, 2, 8.2, 9.2, C.pineSoft, LINE.detail) +
        stroke('M0 -7V11', 2) +
        dot(-3.5, 1.5, 1.4) +
        dot(3.5, 5, 1.4) +
        dot(-3.5, 7, 1.2) +
        circle(0, -8.5, 3.8, C.ink, 1),
    ),
  ),
  rocket: at(
    100,
    26,
    `<g class="flicker">${shape('M-5 10Q0 26 5 10Z', C.ochreBright, LINE.fine)}</g>` +
      shape('M-9 6L-16 16L-8 13Z', C.seal, LINE.fine) +
      shape('M9 6L16 16L8 13Z', C.seal, LINE.fine) +
      shape('M0 -21Q9.5 -9 8.5 10H-8.5Q-9.5 -9 0 -21Z', C.paper, LINE.part) +
      circle(0, -4, 4.4, C.indigoSoft, LINE.detail),
    ' rotate(38)',
  ),
  clock: at(
    26,
    26,
    circle(0, 0, 13.5, C.paper, LINE.part) +
      stroke('M0 0V-7.5M0 0L5.5 2.5', 2.4) +
      dot(0, 0, 1.6, C.seal) +
      stroke('M0 -10.5V-8.8M10.5 0H8.8M0 10.5V8.8M-10.5 0H-8.8', 1.8),
  ),
  moon:
    at(
      104,
      24,
      shape(
        'M6 -13A13.5 13.5 0 1 0 6 13A10.5 10.5 0 1 1 6 -13Z',
        C.ochreBright,
        LINE.part,
      ),
    ) + delayed('float', 0, at(88, 18, sparkle(4.4))),
  broken_heart: at(
    100,
    26,
    heart() + stroke('M0 -8L-3 -2L2 2L-1 8.5', 2.2, C.white),
    ' scale(1.35)',
  ),
  laptop:
    shape('M30 92H98L94 118H34Z', C.wash, LINE.form) +
    stroke(
      'M56 101L51 105L56 109M72 101L77 105L72 109M66 100L62 110',
      2.4,
      C.seal,
    ) +
    stroke('M36 90Q41 85 47 90M81 90Q87 85 92 90', 3.2),
  mug: [
    delayed('float', 0, stroke('M95 79Q91 73 95 67', 2.4, C.inkSoft)),
    delayed('float', -1, stroke('M103 81Q99 75 103 69', 2.4, C.inkSoft)),
    shape('M108 95H114Q121 95 121 103Q121 111 114 111H108', 'none', 2.8),
    rect(84, 89, 25, 27, 4.5, C.sealSoft, LINE.form),
    stroke('M91 99H102', 2.4, C.seal),
    hold(86, 110),
  ].join(''),
  bowl: [
    shape('M34 99Q34 80 64 80Q94 80 94 99Z', C.paper, LINE.part),
    stroke('M79 80L100 56M85 82L106 62', 3, C.brown),
    shape('M29 99H99Q99 121 64 121Q29 121 29 99Z', C.seal, LINE.form),
    stroke('M35 106H93', 2.2, C.paper, 0.78),
  ].join(''),
  bowl_dirt: [
    shape('M34 99Q36 83 64 85Q92 83 94 99Z', C.brownSoft, LINE.part),
    dot(50, 93, 2, C.soil),
    dot(70, 90, 2, C.soil),
    dot(81, 95, 2, C.soil),
    stroke('M79 85L102 64', 3.2, C.slate),
    shape('M29 99H99Q99 121 64 121Q29 121 29 99Z', C.paper, LINE.form),
    stroke('M35 106H93', 2, C.inkSoft, 0.55),
  ].join(''),
  tea: [
    hold(94, 107),
    `<path d="${CUP}" fill="${C.paper}"/>`,
    `<path d="M87.5 91L104.5 91L103 111Q96 115 89 111Z" fill="${C.milkTea}"/>`,
    dot(92, 107, 2.2),
    dot(97, 109, 2.2),
    dot(100, 104, 2.2),
    stroke(CUP, LINE.part),
    rect(83, 71, 26, 5.5, 2.5, C.seal, LINE.detail),
    stroke('M98 71L104 52', 4, C.seal),
  ].join(''),
  mooncake: [
    hold(94, 108),
    circle(94, 96, 17, C.ochreSoft, LINE.form),
    `<circle cx="94" cy="96" r="11.5" fill="none" stroke="${C.ochre}" stroke-width="2.2"/>`,
    stroke('M94 88V104M86 96H102M89 91L99 101M99 91L89 101', 1.8, C.ochre),
  ].join(''),
  brick: [
    hold(95, 108),
    at(
      97,
      98,
      rect(-16, -8.5, 32, 17, 2, C.seal, LINE.part) +
        dot(-8, 0, 2.1, C.sealDeep) +
        dot(0, 0, 2.1, C.sealDeep) +
        dot(8, 0, 2.1, C.sealDeep),
      ' rotate(-12)',
    ),
  ].join(''),
  melon: [
    hold(94, 109),
    at(
      95,
      92,
      shape('M-20 -5A20 20 0 0 0 20 -5Z', C.pine, LINE.part) +
        `<path d="M-16.2 -5A16.2 16.2 0 0 0 16.2 -5Z" fill="${C.paper}"/>` +
        `<path d="M-13.6 -5A13.6 13.6 0 0 0 13.6 -5Z" fill="${C.sealBright}"/>` +
        dot(-5.5, 2.5, 1.6) +
        dot(2, 5, 1.6) +
        dot(6.5, 0.5, 1.6),
    ),
  ].join(''),
  book: [
    shape('M22 96L64 102L106 96V117L64 123L22 117Z', C.seal, LINE.form),
    shape('M26 94L62 100V119L26 114Z', C.paper, LINE.detail),
    shape('M102 94L66 100V119L102 114Z', C.wash, LINE.detail),
    stroke(
      'M32 102L56 106M32 108L56 112M96 102L72 106M96 108L72 112',
      1.7,
      C.inkSoft,
    ),
  ].join(''),
  duck: at(
    97,
    98,
    stroke('M-13 2L-20 -5L-10 -3', 2.4) +
      ellipse(0, 6, 16, 11, C.ochreBright, LINE.part) +
      shape('M-4 4Q4 -1 10 6Q2 10 -4 4Z', C.ochre, LINE.fine) +
      circle(8, -9.5, 9.5, C.ochreBright, LINE.part) +
      shape('M16.5 -9.5L26 -7.5L16.5 -3.5Z', C.seal, LINE.fine) +
      dot(11, -12, 1.8),
  ),
};

// Keep HEAD imported cleanly if needed later (no unused-var warnings)
void HEAD;

// ── Motion ──────────────────────────────────────────────────────────────

export const MOTION = {
  blink: [
    '4.8s infinite',
    '0%,90%,100%{transform:scaleY(1)}95%{transform:scaleY(.1)}',
  ],
  shake: [
    '.45s ease-in-out infinite',
    '0%,100%{transform:rotate(0)}25%{transform:rotate(-2.5deg)}75%{transform:rotate(2.5deg)}',
  ],
  bounce: [
    '.7s ease-in-out infinite',
    '0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}',
  ],
  sway: [
    '2.4s ease-in-out infinite',
    '0%,100%{transform:rotate(-3deg)}50%{transform:rotate(3deg)}',
    '50% 100%',
  ],
  wobble: [
    '.9s ease-in-out infinite',
    '0%,100%{transform:rotate(-8deg)}50%{transform:rotate(8deg)}',
  ],
  float: [
    '2.4s ease-out infinite',
    '0%{opacity:0;transform:translateY(6px)}25%,75%{opacity:1}100%{opacity:0;transform:translateY(-10px)}',
  ],
  drop: [
    '1.8s ease-in infinite',
    '0%{opacity:0;transform:translateY(-3px)}20%{opacity:1}100%{opacity:0;transform:translateY(10px)}',
  ],
  pulse: [
    '.8s ease-in-out infinite',
    '0%,100%{transform:scale(1)}50%{transform:scale(1.2)}',
  ],
  breathe: [
    '2.2s ease-in-out infinite',
    '0%,100%{transform:scale(.65)}50%{transform:scale(1.08)}',
  ],
  spin: ['2.6s linear infinite', '100%{transform:rotate(360deg)}', 'pivot'],
  flicker: [
    '.6s ease-in-out infinite',
    '0%,100%{opacity:1;transform:scale(1)}50%{opacity:.7;transform:scale(1.1)}',
    '50% 100%',
  ],
  wave: [
    '.7s ease-in-out infinite',
    '0%,100%{transform:rotate(-10deg)}50%{transform:rotate(6deg)}',
    'pivot',
  ],
  clap: [
    '.7s ease-in-out infinite',
    '0%,100%{transform:rotate(0)}50%{transform:rotate(-10deg)}',
    'pivot',
  ],
  flash: ['.7s ease-in-out infinite', '0%,100%{opacity:0}40%,60%{opacity:1}'],
  pop: [
    '1.6s ease-in-out infinite',
    '0%,60%,100%{transform:scale(1)}75%{transform:scale(1.1)}',
    'pivot',
  ],
  quiver: [
    '.2s linear infinite',
    '0%,100%{transform:rotate(-1.4deg)}50%{transform:rotate(1.4deg)}',
    'pivot',
  ],
  hop: [
    '.7s ease-in-out infinite',
    '0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}',
  ],
  pump: [
    '.7s ease-in-out infinite',
    '0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}',
  ],
  wag: [
    '.5s ease-in-out infinite',
    '0%,100%{transform:rotate(-8deg)}50%{transform:rotate(8deg)}',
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
    '.45s ease-in-out infinite',
    '0%,100%{transform:translateY(0)}50%{transform:translateY(-3.5px)}',
  ],
  beat: [
    '.9s ease-in-out infinite',
    '0%,100%{transform:scale(1)}50%{transform:scale(1.08)}',
    'pivot',
  ],
  puff: [
    '1.2s ease-out infinite',
    '0%{opacity:0;transform:scale(.4)}30%{opacity:1}100%{opacity:0;transform:scale(1.12)}',
  ],
  tap: [
    '.5s ease-in-out infinite',
    '0%,100%{transform:translateY(0)}50%{transform:translateY(-2px)}',
  ],
  wiggle: [
    '.36s ease-in-out infinite',
    '0%,100%{transform:rotate(-8deg)}50%{transform:rotate(8deg)}',
    'pivot',
  ],
  chew: [
    '.5s ease-in-out infinite',
    '0%,100%{transform:scaleY(1)}50%{transform:scaleY(1.8)}',
  ],
  munch: [
    '.35s ease-in-out infinite',
    '0%,100%{transform:translateY(0)}50%{transform:translateY(2.5px)}',
  ],
  streak: [
    '.5s linear infinite',
    '0%{opacity:0;transform:translateX(8px)}30%{opacity:1}100%{opacity:0;transform:translateX(-10px)}',
  ],
  scan: [
    '2.2s ease-in-out infinite',
    '0%,100%{transform:rotate(-7deg)}50%{transform:rotate(7deg)}',
    'pivot',
  ],
  ...Object.fromEntries(
    STARTS.map((start, index) => [
      `orbit${index}`,
      [
        '2.6s linear infinite',
        Array.from({ length: ORBIT.steps + 1 }, (_, step) => {
          const [x, y] = orbitAt(start + step / ORBIT.steps);
          return `${+((step * 100) / ORBIT.steps).toFixed(2)}%{transform:translate(${x}px,${y}px)}`;
        }).join(''),
        'pivot',
      ],
    ]),
  ),
};
