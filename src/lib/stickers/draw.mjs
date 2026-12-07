// Minimalist ink-line meme sticker palette and SVG helpers.
// Monochrome sumi ink on warm flat paper does the heavy lifting; color is
// reserved strictly for emotional or semantic punchlines (vermilion, tear blue,
// sparkle gold, and OJ verdict stamps).

export const C = {
  ink: '#1e1b18',
  inkSoft: '#6a6359',
  paper: '#fffdfa',
  white: '#ffffff',

  // Signature vermilion-crimson meme accent
  red: '#d64028',
  redSoft: '#fbdad2',

  // Semantic micro-accents (tears/sweat, sparkles/moon/TLE, AC/melon, MLE)
  blue: '#4d96d6',
  gold: '#e09f24',
  green: '#2e8b57',
  plum: '#7b52ab',
};

// Bold, uniform marker weights — nothing below 2.4 so stickers stay razor-sharp
// at 38px inline as well as 112px standalone.
export const LINE = {
  contour: 4.2,
  feature: 3.4,
  mark: 2.6,
};

export const outline = (width = LINE.feature, color = C.ink) =>
  `stroke="${color}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"`;

export const stroke = (d, width = LINE.feature, color = C.ink, opacity) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"${opacity !== undefined ? ` opacity="${opacity}"` : ''}/>`;

export const shape = (d, fill = C.paper, width = LINE.feature, color = C.ink) =>
  `<path d="${d}" fill="${fill}"${width ? ` ${outline(width, color)}` : ''}/>`;

export const rect = (
  x,
  y,
  w,
  h,
  r,
  fill = C.paper,
  width = LINE.mark,
  color = C.ink,
) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"${width ? ` ${outline(width, color)}` : ''}/>`;

export const circle = (
  x,
  y,
  r,
  fill = C.paper,
  width = LINE.feature,
  color = C.ink,
) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"${width ? ` ${outline(width, color)}` : ''}/>`;

export const ellipse = (
  x,
  y,
  rx,
  ry,
  fill = C.paper,
  width = LINE.feature,
  color = C.ink,
) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"${width ? ` ${outline(width, color)}` : ''}/>`;

export const dot = (x, y, r, fill = C.ink, opacity) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"${opacity !== undefined ? ` opacity="${opacity}"` : ''}/>`;

export const at = (x, y, content, extra = '') =>
  `<g transform="translate(${x} ${y})${extra}">${content}</g>`;

// Clean single-path meme icons (zero microscopic specular glints).
export const HEART =
  'M0 8C-11 0 -9.5 -8.8 -4.4 -8.8C-2 -8.8 0 -7 0 -4.8C0 -7 2 -8.8 4.4 -8.8C9.5 -8.8 11 0 0 8Z';
export const TEARDROP =
  'M0 -8.8C3.8 -3 6.6 1 6.6 4.4A6.6 6.6 0 0 1 -6.6 4.4C-6.6 1 -3.8 -3 0 -8.8Z';

export const heart = (fill = C.red, width = 2.6) => shape(HEART, fill, width);

export const teardrop = (fill = C.blue, width = 2.4) =>
  shape(TEARDROP, fill, width);

export const sparkle = (size = 8, fill = C.gold) =>
  shape(
    `M0 ${-size}Q${(size * 0.22).toFixed(1)} ${(-size * 0.22).toFixed(1)} ${size} 0Q${(size * 0.22).toFixed(1)} ${(size * 0.22).toFixed(1)} 0 ${size}Q${(-size * 0.22).toFixed(1)} ${(size * 0.22).toFixed(1)} ${-size} 0Q${(-size * 0.22).toFixed(1)} ${(-size * 0.22).toFixed(1)} 0 ${-size}Z`,
    fill,
    2.4,
  );

// Bold stroke letters for OJ verdict stamps, centred on the origin in a 12×12 box.
export const GLYPHS = {
  A: 'M-5 5L0 -6L5 5M-3 1.2H3',
  C: 'M5 -3Q1 -7 -3 -4Q-6 0 -3 4Q1 7 5 3',
  E: 'M4 -5H-3.5V5H4M-3.5 0H3',
  G: 'M4 -3Q1 -7 -3 -4Q-6 0 -3 4Q1 7 4 3V0H0',
  L: 'M-3.5 -5V5H4',
  M: 'M-5.5 5V-5L0 1L5.5 -5V5',
  T: 'M-5 -5H5M0 -5V5',
  W: 'M-6.5 -5L-3.2 5L0 -1.5L3.2 5L6.5 -5',
};
