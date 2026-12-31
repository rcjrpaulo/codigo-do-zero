// Realce de sintaxe de Python, leve e sem dependências.
// Devolve uma lista de pedaços {t, v}; quem monta o HTML sempre escapa `v`.
import { esc } from './escape.js';

const PALAVRAS = new Set(
  (
    'False None True and as assert async await break class continue def del elif else ' +
    'except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield match case'
  ).split(' ')
);
const EMBUTIDAS = new Set(
  (
    'print input len range int float str bool list dict set tuple type round abs min max sum sorted ' +
    'reversed enumerate zip open isinstance map filter any all ord chr divmod pow repr format id help dir'
  ).split(' ')
);

export function tokenizarPython(codigo) {
  const s = String(codigo);
  const partes = [];
  const empurra = (t, v) => {
    const ultima = partes[partes.length - 1];
    if (ultima && ultima.t === t) ultima.v += v;
    else partes.push({ t, v });
  };
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (c === '#') {
      let f = s.indexOf('\n', i);
      if (f === -1) f = s.length;
      empurra('com', s.slice(i, f));
      i = f;
      continue;
    }
    // Textos: prefixo opcional (f, r, b, fr...), aspas simples, duplas ou triplas.
    const texto = /^(?:[fFrRbBuU]{1,2})?("""|'''|"|')/.exec(s.slice(i, i + 5));
    if (texto && (i === 0 || !/[A-Za-z0-9_]/.test(s[i - 1]))) {
      const aspas = texto[1];
      let j = i + texto[0].length;
      while (j < s.length) {
        if (s[j] === '\\') {
          j += 2;
          continue;
        }
        if (aspas.length === 1 && s[j] === '\n') break;
        if (s.startsWith(aspas, j)) {
          j += aspas.length;
          break;
        }
        j += 1;
      }
      empurra('str', s.slice(i, Math.min(j, s.length)));
      i = Math.min(j, s.length);
      continue;
    }
    if (/[0-9]/.test(c) && (i === 0 || !/[A-Za-z_]/.test(s[i - 1]))) {
      const num = /^[0-9][0-9_]*(?:\.[0-9_]+)?(?:[eE][+-]?[0-9]+)?/.exec(s.slice(i))[0];
      empurra('num', num);
      i += num.length;
      continue;
    }
    if (/[A-Za-z_\u00c0-\u024f]/.test(c)) {
      const nome = /^[A-Za-z_\u00c0-\u024f][A-Za-z0-9_\u00c0-\u024f]*/.exec(s.slice(i))[0];
      const anterior = partes[partes.length - 1];
      const depoisDeDef = anterior && /\b(def|class)\s+$/.test((partes[partes.length - 2]?.v || '') + anterior.v);
      let t = 'txt';
      if (PALAVRAS.has(nome)) t = 'kw';
      else if (depoisDeDef) t = 'fn';
      else if (EMBUTIDAS.has(nome) && /^\s*\(/.test(s.slice(i + nome.length))) t = 'bi';
      empurra(t, nome);
      i += nome.length;
      continue;
    }
    empurra('txt', c);
    i += 1;
  }
  return partes;
}

/** HTML com <span class="t-..."> já escapado. */
export function realcarPython(codigo) {
  return tokenizarPython(codigo)
    .map(p => (p.t === 'txt' ? esc(p.v) : `<span class="t-${p.t}">${esc(p.v)}</span>`))
    .join('');
}
