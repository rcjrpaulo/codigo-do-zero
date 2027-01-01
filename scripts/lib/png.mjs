// PNG generator without dependencies (Node's zlib) and our own 5x7 pixel font.
// Used for the Open Graph image and for the manifest icons.
import { deflateSync, crc32 } from 'node:zlib';

export function createCanvas(width, height, color = [255, 255, 255]) {
  const data = Buffer.alloc(width * height * 3);
  for (let i = 0; i < width * height; i += 1) {
    data[i * 3] = color[0];
    data[i * 3 + 1] = color[1];
    data[i * 3 + 2] = color[2];
  }
  return { width, height, data };
}

export function rectangle(screen, x, y, w, h, color, radius = 0) {
  const x0 = Math.max(0, Math.round(x)),
    y0 = Math.max(0, Math.round(y));
  const x1 = Math.min(screen.width, Math.round(x + w)),
    y1 = Math.min(screen.height, Math.round(y + h));
  for (let py = y0; py < y1; py += 1) {
    for (let px = x0; px < x1; px += 1) {
      if (radius) {
        const dx = px < x + radius ? x + radius - px - 0.5 : px >= x + w - radius ? px - (x + w - radius) + 0.5 : 0;
        const dy = py < y + radius ? y + radius - py - 0.5 : py >= y + h - radius ? py - (y + h - radius) + 0.5 : 0;
        if (dx > 0 && dy > 0 && dx * dx + dy * dy > radius * radius) continue;
      }
      const i = (py * screen.width + px) * 3;
      screen.data[i] = color[0];
      screen.data[i + 1] = color[1];
      screen.data[i + 2] = color[2];
    }
  }
}

// 5x7 font. Each letter: 7 rows of 5 columns ("#" = lit pixel).
const F = {
  A: '.###.|#...#|#...#|#####|#...#|#...#|#...#',
  B: '####.|#...#|#...#|####.|#...#|#...#|####.',
  C: '.###.|#...#|#....|#....|#....|#...#|.###.',
  D: '####.|#...#|#...#|#...#|#...#|#...#|####.',
  E: '#####|#....|#....|####.|#....|#....|#####',
  F: '#####|#....|#....|####.|#....|#....|#....',
  G: '.###.|#...#|#....|#.###|#...#|#...#|.###.',
  H: '#...#|#...#|#...#|#####|#...#|#...#|#...#',
  I: '.###.|..#..|..#..|..#..|..#..|..#..|.###.',
  J: '..###|...#.|...#.|...#.|...#.|#..#.|.##..',
  K: '#...#|#..#.|#.#..|##...|#.#..|#..#.|#...#',
  L: '#....|#....|#....|#....|#....|#....|#####',
  M: '#...#|##.##|#.#.#|#.#.#|#...#|#...#|#...#',
  N: '#...#|##..#|#.#.#|#..##|#...#|#...#|#...#',
  O: '.###.|#...#|#...#|#...#|#...#|#...#|.###.',
  P: '####.|#...#|#...#|####.|#....|#....|#....',
  Q: '.###.|#...#|#...#|#...#|#.#.#|#..#.|.##.#',
  R: '####.|#...#|#...#|####.|#.#..|#..#.|#...#',
  S: '.####|#....|#....|.###.|....#|....#|####.',
  T: '#####|..#..|..#..|..#..|..#..|..#..|..#..',
  U: '#...#|#...#|#...#|#...#|#...#|#...#|.###.',
  V: '#...#|#...#|#...#|#...#|#...#|.#.#.|..#..',
  W: '#...#|#...#|#...#|#.#.#|#.#.#|##.##|#...#',
  X: '#...#|#...#|.#.#.|..#..|.#.#.|#...#|#...#',
  Y: '#...#|#...#|.#.#.|..#..|..#..|..#..|..#..',
  Z: '#####|....#|...#.|..#..|.#...|#....|#####',
  0: '.###.|#...#|#..##|#.#.#|##..#|#...#|.###.',
  1: '..#..|.##..|..#..|..#..|..#..|..#..|.###.',
  2: '.###.|#...#|....#|...#.|..#..|.#...|#####',
  3: '####.|....#|....#|.###.|....#|....#|####.',
  4: '...#.|..##.|.#.#.|#..#.|#####|...#.|...#.',
  5: '#####|#....|####.|....#|....#|#...#|.###.',
  6: '.###.|#....|#....|####.|#...#|#...#|.###.',
  7: '#####|....#|...#.|..#..|.#...|.#...|.#...',
  8: '.###.|#...#|#...#|.###.|#...#|#...#|.###.',
  9: '.###.|#...#|#...#|.####|....#|....#|.###.',
  ' ': '.....|.....|.....|.....|.....|.....|.....',
  '.': '.....|.....|.....|.....|.....|.##..|.##..',
  ',': '.....|.....|.....|.....|.##..|..#..|.#...',
  ':': '.....|.##..|.##..|.....|.##..|.##..|.....',
  '-': '.....|.....|.....|#####|.....|.....|.....',
  _: '.....|.....|.....|.....|.....|.....|#####',
  '[': '.###.|.#...|.#...|.#...|.#...|.#...|.###.',
  ']': '.###.|...#.|...#.|...#.|...#.|...#.|.###.',
  '(': '...#.|..#..|.#...|.#...|.#...|..#..|...#.',
  ')': '.#...|..#..|...#.|...#.|...#.|..#..|.#...',
  '>': '.#...|..#..|...#.|....#|...#.|..#..|.#...',
  '"': '.#.#.|.#.#.|.....|.....|.....|.....|.....',
  '!': '..#..|..#..|..#..|..#..|..#..|.....|..#..',
  '=': '.....|.....|#####|.....|#####|.....|.....',
  '+': '.....|..#..|..#..|#####|..#..|..#..|.....',
  '/': '....#|....#|...#.|..#..|.#...|#....|#....',
  '#': '.#.#.|.#.#.|#####|.#.#.|#####|.#.#.|.#.#.',
};
// Accented letters: base letter + mark drawn two rows above.
const ACCENTS = {
  Á: ['A', '...#.|..#..'],
  É: ['E', '...#.|..#..'],
  Í: ['I', '...#.|..#..'],
  Ó: ['O', '...#.|..#..'],
  Ú: ['U', '...#.|..#..'],
  Ã: ['A', '.#.#.|#.#..'],
  Õ: ['O', '.#.#.|#.#..'],
  Â: ['A', '..#..|.#.#.'],
  Ê: ['E', '..#..|.#.#.'],
  Ç: ['C', null],
};

/** Writes text with the pixel font. `scale` = size of each font pixel. Returns the width used. */
export function text(screen, str, x, y, scale, color) {
  let cx = x;
  for (const ch of String(str).toUpperCase()) {
    let base = ch;
    let brand = null;
    if (ACCENTS[ch]) [base, brand] = ACCENTS[ch];
    const glyph = F[base] || F[' '];
    glyph.split('|').forEach((line, ly) => {
      [...line].forEach((p, lx) => {
        if (p === '#') rectangle(screen, cx + lx * scale, y + ly * scale, scale, scale, color);
      });
    });
    if (brand)
      brand.split('|').forEach((line, ly) => {
        [...line].forEach((p, lx) => {
          if (p === '#') rectangle(screen, cx + lx * scale, y + (ly - 3) * scale, scale, scale, color);
        });
      });
    if (ch === 'Ç') {
      rectangle(screen, cx + 2 * scale, y + 7 * scale, scale, scale, color);
      rectangle(screen, cx + scale, y + 8 * scale, scale, scale, color);
    }
    cx += 6 * scale;
  }
  return cx - x - scale;
}

export const textWidth = (str, scale) => String(str).length * 6 * scale - scale;

export function toPng(screen) {
  const { width, height, data } = screen;
  const lines = Buffer.alloc((width * 3 + 1) * height);
  for (let y = 0; y < height; y += 1) {
    lines[y * (width * 3 + 1)] = 0;
    data.copy(lines, y * (width * 3 + 1) + 1, y * width * 3, (y + 1) * width * 3);
  }
  const block = (type, content) => {
    const length = Buffer.alloc(4);
    length.writeUInt32BE(content.length);
    const body = Buffer.concat([Buffer.from(type, 'ascii'), content]);
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(body) >>> 0);
    return Buffer.concat([length, body, crc]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 2;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    block('IHDR', ihdr),
    block('IDAT', deflateSync(lines, { level: 9 })),
    block('IEND', Buffer.alloc(0)),
  ]);
}

const INK = [27, 26, 46],
  PAPER = [250, 247, 240],
  YELLOW = [255, 190, 46],
  PURPLE = [91, 87, 232],
  GREEN = [38, 166, 120],
  GRAY = [124, 122, 150];

/** Square icon: rounded dark background with the [0] brand. */
export function icon(size) {
  const t = createCanvas(size, size, INK);
  const e = Math.floor(size / 15);
  const width = textWidth('[0]', e);
  const x = Math.round((size - width) / 2),
    y = Math.round((size - 7 * e) / 2);
  text(t, '[', x, y, e, YELLOW);
  text(t, '0', x + 6 * e, y, e, PAPER);
  text(t, ']', x + 12 * e, y, e, YELLOW);
  return toPng(t);
}

/** 1200x630 Open Graph image. */
export function ogImage(name, line2, line3) {
  const t = createCanvas(1200, 630, INK);
  rectangle(t, 0, 0, 1200, 14, YELLOW);
  // brand
  text(t, '[', 80, 96, 9, YELLOW);
  text(t, '0', 80 + 54, 96, 9, PAPER);
  text(t, ']', 80 + 108, 96, 9, YELLOW);
  text(t, name, 80 + 200, 96, 9, PAPER);
  // code window
  rectangle(t, 80, 230, 1040, 300, [38, 37, 62], 18);
  rectangle(t, 110, 256, 16, 16, [240, 98, 92], 8);
  rectangle(t, 136, 256, 16, 16, YELLOW, 8);
  rectangle(t, 162, 256, 16, 16, GREEN, 8);
  text(t, '>>>', 116, 316, 6, GRAY);
  const a = 116 + 4 * 36;
  text(
    t,
    'PRINT',
    a,
    316,
    6,
    PURPLE.map(c => Math.min(255, c + 70))
  );
  text(t, '(', a + 5 * 36, 316, 6, PAPER);
  text(t, `"${line2}"`, a + 6 * 36, 316, 6, [150, 220, 170]);
  text(t, ')', a + (8 + line2.length) * 36, 316, 6, PAPER);
  text(t, line2, 116, 400, 6, PAPER);
  rectangle(t, 116, 470, 24, 8, YELLOW);
  text(
    t,
    line3,
    80,
    566,
    4,
    GRAY.map(c => c + 60)
  );
  return toPng(t);
}
