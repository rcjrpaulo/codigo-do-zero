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

// Cada leitor olha o texto a partir de `i` e devolve o pedaço que reconheceu, ou null.
function lerComentario(s, i) {
  if (s[i] !== '#') return null;
  const fim = s.indexOf('\n', i);
  return { t: 'com', v: s.slice(i, fim === -1 ? s.length : fim) };
}

/** Textos: prefixo opcional (f, r, b, fr...), aspas simples, duplas ou triplas. */
function lerTexto(s, i) {
  const abertura = /^(?:[fFrRbBuU]{1,2})?("""|'''|"|')/.exec(s.slice(i, i + 5));
  if (!abertura || (i > 0 && /[A-Za-z0-9_]/.test(s[i - 1]))) return null;
  const aspas = abertura[1];
  let j = i + abertura[0].length;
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
  return { t: 'str', v: s.slice(i, j) };
}

function lerNumero(s, i) {
  if (!/[0-9]/.test(s[i]) || (i > 0 && /[A-Za-z_]/.test(s[i - 1]))) return null;
  return { t: 'num', v: /^[0-9][0-9_]*(?:\.[0-9_]+)?(?:[eE][+-]?[0-9]+)?/.exec(s.slice(i))[0] };
}

function lerNome(s, i, partes) {
  const nome = /^[A-Za-z_\u00c0-\u024f][A-Za-z0-9_\u00c0-\u024f]*/.exec(s.slice(i))?.[0];
  return nome ? { t: tipoDoNome(nome, s.slice(i + nome.length), partes), v: nome } : null;
}

function tipoDoNome(nome, resto, partes) {
  if (PALAVRAS.has(nome)) return 'kw';
  const antes = partes
    .slice(-2)
    .map(p => p.v)
    .join('');
  if (/\b(def|class)\s+$/.test(antes)) return 'fn';
  return EMBUTIDAS.has(nome) && /^\s*\(/.test(resto) ? 'bi' : 'txt';
}

export function tokenizarPython(codigo) {
  const s = String(codigo);
  const partes = [];
  let i = 0;
  while (i < s.length) {
    const { t, v } = lerComentario(s, i) ||
      lerTexto(s, i) ||
      lerNumero(s, i) ||
      lerNome(s, i, partes) || { t: 'txt', v: s[i] };
    const ultima = partes[partes.length - 1];
    if (ultima && ultima.t === t) ultima.v += v;
    else partes.push({ t, v });
    i += v.length;
  }
  return partes;
}

/** HTML com <span class="t-..."> já escapado. */
export function realcarPython(codigo) {
  return tokenizarPython(codigo)
    .map(p => (p.t === 'txt' ? esc(p.v) : `<span class="t-${p.t}">${esc(p.v)}</span>`))
    .join('');
}
