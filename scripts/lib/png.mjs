// Gerador de PNG sem dependências (zlib do Node) e uma fonte de pixels 5x7 própria.
// Usado para a imagem Open Graph e para os ícones do manifest.
import { deflateSync, crc32 } from 'node:zlib';

export function criarTela(largura, altura, cor = [255, 255, 255]) {
  const dados = Buffer.alloc(largura * altura * 3);
  for (let i = 0; i < largura * altura; i += 1) {
    dados[i * 3] = cor[0];
    dados[i * 3 + 1] = cor[1];
    dados[i * 3 + 2] = cor[2];
  }
  return { largura, altura, dados };
}

export function retangulo(tela, x, y, w, h, cor, raio = 0) {
  const x0 = Math.max(0, Math.round(x)),
    y0 = Math.max(0, Math.round(y));
  const x1 = Math.min(tela.largura, Math.round(x + w)),
    y1 = Math.min(tela.altura, Math.round(y + h));
  for (let py = y0; py < y1; py += 1) {
    for (let px = x0; px < x1; px += 1) {
      if (raio) {
        const dx = px < x + raio ? x + raio - px - 0.5 : px >= x + w - raio ? px - (x + w - raio) + 0.5 : 0;
        const dy = py < y + raio ? y + raio - py - 0.5 : py >= y + h - raio ? py - (y + h - raio) + 0.5 : 0;
        if (dx > 0 && dy > 0 && dx * dx + dy * dy > raio * raio) continue;
      }
      const i = (py * tela.largura + px) * 3;
      tela.dados[i] = cor[0];
      tela.dados[i + 1] = cor[1];
      tela.dados[i + 2] = cor[2];
    }
  }
}

// Fonte 5x7. Cada letra: 7 linhas de 5 colunas ("#" = pixel aceso).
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
// Letras acentuadas: letra base + marca desenhada duas linhas acima.
const ACENTOS = {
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

/** Escreve texto com a fonte de pixels. `escala` = tamanho de cada pixel da fonte. Devolve a largura usada. */
export function texto(tela, str, x, y, escala, cor) {
  let cx = x;
  for (const ch of String(str).toUpperCase()) {
    let base = ch;
    let marca = null;
    if (ACENTOS[ch]) [base, marca] = ACENTOS[ch];
    const glifo = F[base] || F[' '];
    glifo.split('|').forEach((linha, ly) => {
      [...linha].forEach((p, lx) => {
        if (p === '#') retangulo(tela, cx + lx * escala, y + ly * escala, escala, escala, cor);
      });
    });
    if (marca)
      marca.split('|').forEach((linha, ly) => {
        [...linha].forEach((p, lx) => {
          if (p === '#') retangulo(tela, cx + lx * escala, y + (ly - 3) * escala, escala, escala, cor);
        });
      });
    if (ch === 'Ç') {
      retangulo(tela, cx + 2 * escala, y + 7 * escala, escala, escala, cor);
      retangulo(tela, cx + escala, y + 8 * escala, escala, escala, cor);
    }
    cx += 6 * escala;
  }
  return cx - x - escala;
}

export const larguraDoTexto = (str, escala) => String(str).length * 6 * escala - escala;

export function paraPng(tela) {
  const { largura, altura, dados } = tela;
  const linhas = Buffer.alloc((largura * 3 + 1) * altura);
  for (let y = 0; y < altura; y += 1) {
    linhas[y * (largura * 3 + 1)] = 0;
    dados.copy(linhas, y * (largura * 3 + 1) + 1, y * largura * 3, (y + 1) * largura * 3);
  }
  const bloco = (tipo, conteudo) => {
    const tam = Buffer.alloc(4);
    tam.writeUInt32BE(conteudo.length);
    const corpo = Buffer.concat([Buffer.from(tipo, 'ascii'), conteudo]);
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(corpo) >>> 0);
    return Buffer.concat([tam, corpo, crc]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(largura, 0);
  ihdr.writeUInt32BE(altura, 4);
  ihdr[8] = 8;
  ihdr[9] = 2;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    bloco('IHDR', ihdr),
    bloco('IDAT', deflateSync(linhas, { level: 9 })),
    bloco('IEND', Buffer.alloc(0)),
  ]);
}

const TINTA = [27, 26, 46],
  PAPEL = [250, 247, 240],
  AMARELO = [255, 190, 46],
  ROXO = [91, 87, 232],
  VERDE = [38, 166, 120],
  CINZA = [124, 122, 150];

/** Ícone quadrado: fundo escuro arredondado com a marca [0]. */
export function icone(lado) {
  const t = criarTela(lado, lado, TINTA);
  const e = Math.floor(lado / 15);
  const largura = larguraDoTexto('[0]', e);
  const x = Math.round((lado - largura) / 2),
    y = Math.round((lado - 7 * e) / 2);
  texto(t, '[', x, y, e, AMARELO);
  texto(t, '0', x + 6 * e, y, e, PAPEL);
  texto(t, ']', x + 12 * e, y, e, AMARELO);
  return paraPng(t);
}

/** Imagem Open Graph 1200x630. */
export function imagemOg(nome, linha2, linha3) {
  const t = criarTela(1200, 630, TINTA);
  retangulo(t, 0, 0, 1200, 14, AMARELO);
  // marca
  texto(t, '[', 80, 96, 9, AMARELO);
  texto(t, '0', 80 + 54, 96, 9, PAPEL);
  texto(t, ']', 80 + 108, 96, 9, AMARELO);
  texto(t, nome, 80 + 200, 96, 9, PAPEL);
  // janela de código
  retangulo(t, 80, 230, 1040, 300, [38, 37, 62], 18);
  retangulo(t, 110, 256, 16, 16, [240, 98, 92], 8);
  retangulo(t, 136, 256, 16, 16, AMARELO, 8);
  retangulo(t, 162, 256, 16, 16, VERDE, 8);
  texto(t, '>>>', 116, 316, 6, CINZA);
  const a = 116 + 4 * 36;
  texto(
    t,
    'PRINT',
    a,
    316,
    6,
    ROXO.map(c => Math.min(255, c + 70))
  );
  texto(t, '(', a + 5 * 36, 316, 6, PAPEL);
  texto(t, `"${linha2}"`, a + 6 * 36, 316, 6, [150, 220, 170]);
  texto(t, ')', a + (8 + linha2.length) * 36, 316, 6, PAPEL);
  texto(t, linha2, 116, 400, 6, PAPEL);
  retangulo(t, 116, 470, 24, 8, AMARELO);
  texto(
    t,
    linha3,
    80,
    566,
    4,
    CINZA.map(c => c + 60)
  );
  return paraPng(t);
}
