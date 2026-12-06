// Shared risograph / editorial ink-and-vermilion palette and hand-drawn SVG
// helpers for the sticker set. Designed to belong directly to the blog's warm
// paper (#f6f2ea), deep sumi ink (#201d18), and terracotta seal (#b85a31) aesthetic.

export const C = {
  // Primary editorial ink & warm rice-paper tones
  ink: '#201d18',
  inkSoft: '#4c463e',
  paper: '#fcf8f0',
  wash: '#ede5d6',
  washDeep: '#ddd2be',
  white: '#ffffff',

  // Signature vermilion / terracotta seal accent
  seal: '#c9502d',
  sealBright: '#e3633c',
  sealSoft: '#f6d8cc',
  sealDeep: '#963418',

  // Restrained mineral print pigments (muted risograph harmony)
  indigo: '#3e6f9e',
  indigoBright: '#5c9ad2',
  indigoSoft: '#d5e6f4',
  ochre: '#d99826',
  ochreBright: '#f2be42',
  ochreSoft: '#f8e6b8',
  pine: '#3a8c5c',
  pineSoft: '#cce6d4',
  plum: '#7a52a8',
  plumSoft: '#e4daf2',
  slate: '#474c57',
  slateSoft: '#d7dbe2',
  brown: '#7d5034',
  brownSoft: '#e6cfc0',
  soil: '#6d503b',
  milkTea: '#e5b79c',
};

// Consistent fountain-pen ink weights across the whole sticker family.
export const LINE = {
  head: 3.5,
  form: 3.1,
  part: 2.7,
  detail: 2.1,
  fine: 1.7,
};

export const outline = (width = LINE.form, color = C.ink) =>
  `stroke="${color}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"`;

export const stroke = (d, width = LINE.form, color = C.ink, opacity) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"${opacity !== undefined ? ` opacity="${opacity}"` : ''}/>`;

export const shape = (d, fill = C.paper, width = LINE.form, color = C.ink) =>
  `<path d="${d}" fill="${fill}"${width ? ` ${outline(width, color)}` : ''}/>`;

export const rect = (
  x,
  y,
  w,
  h,
  r,
  fill = C.paper,
  width = LINE.part,
  color = C.ink,
) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"${width ? ` ${outline(width, color)}` : ''}/>`;

export const circle = (
  x,
  y,
  r,
  fill = C.paper,
  width = LINE.part,
  color = C.ink,
) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"${width ? ` ${outline(width, color)}` : ''}/>`;

export const ellipse = (
  x,
  y,
  rx,
  ry,
  fill = C.paper,
  width = LINE.part,
  color = C.ink,
) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"${width ? ` ${outline(width, color)}` : ''}/>`;

export const dot = (x, y, r, fill = C.ink, opacity) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"${opacity !== undefined ? ` opacity="${opacity}"` : ''}/>`;

export const at = (x, y, content, extra = '') =>
  `<g transform="translate(${x} ${y})${extra}">${content}</g>`;

// A stroke with a crisp paper backing so floating marks stay clean over ink lines.
export const pinned = (d, width, color) =>
  stroke(d, width + 3.4, C.white) + stroke(d, width, color);

export const HEART =
  'M0 8.2C-11.5 0 -10 -9 -4.5 -9C-2 -9 0 -7.2 0 -5C0 -7.2 2 -9 4.5 -9C10 -9 11.5 0 0 8.2Z';
export const TEARDROP =
  'M0 -8.8C4 -3 6.8 1 6.8 4.4A6.8 6.8 0 0 1 -6.8 4.4C-6.8 1 -4 -3 0 -8.8Z';

// Hand-stamped vermilion heart with subtle paper gleam.
export const heart = (fill = C.seal) =>
  `<path d="${HEART}" fill="${fill}" stroke="${C.ink}" stroke-width="2.1" stroke-linejoin="round"/>` +
  `<path d="M-5.4 -4.6Q-3.6 -6.2 -2.2 -5" fill="none" stroke="${C.white}" stroke-width="1.6" stroke-linecap="round" opacity=".78"/>`;

// Hand-inked indigo droplet with white glint.
export const teardrop = (fill = C.indigoBright) =>
  `<path d="${TEARDROP}" fill="${fill}" stroke="${C.ink}" stroke-width="1.9" stroke-linejoin="round"/>` +
  `<path d="M-2.6 2Q-2.8 4.4 -1.4 5.6" fill="none" stroke="${C.white}" stroke-width="1.5" stroke-linecap="round" opacity=".82"/>`;

// Four-point ochre ink sparkle.
export const sparkle = (size = 8, fill = C.ochreBright) =>
  `<path d="M0 ${-size}Q${size * 0.2} ${-size * 0.2} ${size} 0Q${size * 0.2} ${size * 0.2} 0 ${size}Q${-size * 0.2} ${size * 0.2} ${-size} 0Q${-size * 0.2} ${-size * 0.2} 0 ${-size}Z" fill="${fill}" ${outline(1.7)}/>`;

// Letters drawn as crisp strokes, centred on the origin in a 12×12 box.
export const GLYPHS = {
  A: 'M-5 5L0 -6L5 5M-3 1H3',
  C: 'M5 -3Q1 -7 -3 -4Q-6 0 -3 4Q1 7 5 3',
  E: 'M4 -5H-3V5H4M-3 0H3',
  G: 'M4 -3Q1 -7 -3 -4Q-6 0 -3 4Q1 7 4 3V0H0',
  L: 'M-3 -5V5H4',
  M: 'M-6 5V-5L0 1L6 -5V5',
  R: 'M-3 5V-5H2A3 3 0 0 1 2 1H-3M1 1L4 5',
  T: 'M-5 -5H5M0 -5V5',
  W: 'M-7 -5L-3.5 5L0 -2L3.5 5L7 -5',
  Q: 'M-3 -5H3Q6 -5 6 0Q6 5 3 5H-3Q-6 5 -6 0Q-6 -5 -3 -5ZM2 3L6 7',
};
