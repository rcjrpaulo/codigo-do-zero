// Python syntax highlighting, light and without dependencies.
// Returns a list of tokens {t, v}; whoever builds the HTML always escapes `v`.
import { esc } from './escape.js';

const KEYWORDS = new Set(
  (
    'False None True and as assert async await break class continue def del elif else ' +
    'except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield match case'
  ).split(' ')
);
const BUILTINS = new Set(
  (
    'print input len range int float str bool list dict set tuple type round abs min max sum sorted ' +
    'reversed enumerate zip open isinstance map filter any all ord chr divmod pow repr format id help dir'
  ).split(' ')
);

// Each reader looks at the text from `i` onwards and returns the token it recognized, or null.
function readComment(s, i) {
  if (s[i] !== '#') return null;
  const end = s.indexOf('\n', i);
  return { t: 'com', v: s.slice(i, end === -1 ? s.length : end) };
}

/** Strings: optional prefix (f, r, b, fr...), single, double or triple quotes. */
function readString(s, i) {
  const opening = /^(?:[fFrRbBuU]{1,2})?("""|'''|"|')/.exec(s.slice(i, i + 5));
  if (!opening || (i > 0 && /[A-Za-z0-9_]/.test(s[i - 1]))) return null;
  const quote = opening[1];
  let j = i + opening[0].length;
  while (j < s.length) {
    if (s[j] === '\\') {
      j += 2;
      continue;
    }
    if (quote.length === 1 && s[j] === '\n') break;
    if (s.startsWith(quote, j)) {
      j += quote.length;
      break;
    }
    j += 1;
  }
  return { t: 'str', v: s.slice(i, j) };
}

function readNumber(s, i) {
  if (!/[0-9]/.test(s[i]) || (i > 0 && /[A-Za-z_]/.test(s[i - 1]))) return null;
  return { t: 'num', v: /^[0-9][0-9_]*(?:\.[0-9_]+)?(?:[eE][+-]?[0-9]+)?/.exec(s.slice(i))[0] };
}

function readName(s, i, parts) {
  const name = /^[A-Za-z_\u00c0-\u024f][A-Za-z0-9_\u00c0-\u024f]*/.exec(s.slice(i))?.[0];
  return name ? { t: nameType(name, s.slice(i + name.length), parts), v: name } : null;
}

function nameType(name, rest, parts) {
  if (KEYWORDS.has(name)) return 'kw';
  const before = parts
    .slice(-2)
    .map(p => p.v)
    .join('');
  if (/\b(def|class)\s+$/.test(before)) return 'fn';
  return BUILTINS.has(name) && /^\s*\(/.test(rest) ? 'bi' : 'txt';
}

export function tokenizePython(code) {
  const s = String(code);
  const parts = [];
  let i = 0;
  while (i < s.length) {
    const { t, v } = readComment(s, i) ||
      readString(s, i) ||
      readNumber(s, i) ||
      readName(s, i, parts) || { t: 'txt', v: s[i] };
    const last = parts[parts.length - 1];
    if (last && last.t === t) last.v += v;
    else parts.push({ t, v });
    i += v.length;
  }
  return parts;
}

/** HTML with <span class="t-..."> already escaped. */
export function highlightPython(code) {
  return tokenizePython(code)
    .map(p => (p.t === 'txt' ? esc(p.v) : `<span class="t-${p.t}">${esc(p.v)}</span>`))
    .join('');
}
