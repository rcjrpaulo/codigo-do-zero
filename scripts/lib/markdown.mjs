// Markdown próprio, pequeno e seguro: tudo é escapado; nenhum HTML do autor passa direto
// (a única exceção é <kbd>tecla</kbd>, reconhecida por padrão e remontada pelo gerador).
import { esc, urlSegura } from '../../src/js/nucleo/escape.js';

export function slugificar(texto) {
  return String(texto)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const RE_INLINE =
  /`([^`\n]+)`|\[([^\]\n]+)\]\(([^)\s]+)\)|\*\*([^\n]+?)\*\*|\*(?!\s)([^*\n]+?)(?<!\s)\*|<kbd>([^<>\n]{1,24})<\/kbd>/g;

/**
 * @param ctx { base: string (basePath) }
 */
export function inline(texto, ctx = {}) {
  const base = ctx.base || '';
  let html = '';
  let ultimo = 0;
  RE_INLINE.lastIndex = 0;
  const s = String(texto);
  for (let m = RE_INLINE.exec(s); m; m = RE_INLINE.exec(s)) {
    html += esc(s.slice(ultimo, m.index));
    ultimo = m.index + m[0].length;
    if (m[1] !== undefined) {
      html += `<code>${esc(m[1])}</code>`;
    } else if (m[2] !== undefined) {
      const url = urlSegura(m[3]);
      if (!url) throw new Error(`link não permitido no conteúdo: ${m[3]}`);
      const rotulo = inline(m[2], ctx);
      if (url.startsWith('/')) html += `<a href="${esc(base + url)}">${rotulo}</a>`;
      else if (url.startsWith('#') || url.startsWith('mailto:')) html += `<a href="${esc(url)}">${rotulo}</a>`;
      else
        html += `<a href="${esc(url)}" rel="noopener noreferrer" target="_blank">${rotulo}<span class="so-leitor"> (abre em nova aba)</span></a>`;
    } else if (m[4] !== undefined) {
      html += `<strong>${inline(m[4], ctx)}</strong>`;
    } else if (m[5] !== undefined) {
      html += `<em>${inline(m[5], ctx)}</em>`;
    } else if (m[6] !== undefined) {
      html += `<kbd>${esc(m[6])}</kbd>`;
    }
    RE_INLINE.lastIndex = ultimo;
  }
  return html + esc(s.slice(ultimo));
}

/** Texto puro (para meta description, JSON-LD etc.). */
export function textoPuro(md) {
  return String(md)
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`\n]+)`/g, '$1')
    .replace(/\[([^\]\n]+)\]\(([^)\s]+)\)/g, '$1')
    .replace(/\*\*([^\n]+?)\*\*/g, '$1')
    .replace(/\*(?!\s)([^*\n]+?)(?<!\s)\*/g, '$1')
    .replace(/<\/?kbd>/g, '')
    .replace(/^\s*(#{1,6}|>|[-+]|\d+\.)\s+/gm, '')
    .replace(/\[!(dica|nota|atencao)\]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

const RE_CERCA = /^(`{3,})\s*(.*)$/;

/**
 * Quebra o texto em blocos de primeiro nível.
 * @returns Array<{tipo:'codigo', info:string, texto:string, linha:number} | {tipo:'linhas', linhas:string[], linha:number}>
 */
export function separarCercas(texto, linhaInicial = 1) {
  const linhas = String(texto).replace(/\r\n?/g, '\n').split('\n');
  const blocos = [];
  let atual = null;
  for (let i = 0; i < linhas.length; i += 1) {
    const m = RE_CERCA.exec(linhas[i]);
    if (m) {
      const cerca = m[1];
      const info = m[2].trim();
      const inicio = i;
      const corpo = [];
      i += 1;
      while (i < linhas.length && !(linhas[i].startsWith(cerca) && linhas[i].trim() === cerca)) {
        corpo.push(linhas[i]);
        i += 1;
      }
      if (i >= linhas.length)
        throw new Error(`bloco de código aberto na linha ${linhaInicial + inicio} e nunca fechado`);
      blocos.push({ tipo: 'codigo', info, texto: corpo.join('\n'), linha: linhaInicial + inicio });
      atual = null;
      continue;
    }
    if (!atual) {
      atual = { tipo: 'linhas', linhas: [], linha: linhaInicial + i };
      blocos.push(atual);
    }
    atual.linhas.push(linhas[i]);
  }
  return blocos;
}

const ROTULOS = { dica: 'Dica', nota: 'Nota', atencao: 'Atenção' };

const vazia = l => l.trim() === '';
const RE_LINHA_DE_TABELA = /^\|.*\|\s*$/;
const RE_ITEM = /^(\s*)([-+]|\d+\.)\s+(.*)$/;
const RE_ITEM_SEM_RECUO = /^([-+]|\d+\.)\s/;

// Cada leitor recebe as linhas a partir de `i`. Se a linha for o começo do seu bloco, devolve o HTML e a
// posição seguinte: { html, fim }. Senão devolve null e o próximo leitor tenta.

function lerTitulo(linhas, i, ctx) {
  const m = /^(#{2,4})\s+(.+?)\s*$/.exec(linhas[i]);
  if (!m && /^#\s/.test(linhas[i]))
    throw new Error('não use título de nível 1 (#) no conteúdo: o título da página vem do front matter');
  // Sem este aviso, a linha não seria de bloco nenhum e a leitura nunca sairia dela.
  if (/^#{2,4}\s$/.test(linhas[i])) throw new Error('título sem texto no conteúdo');
  if (!m) return null;
  const nivel = m[1].length;
  return { html: `<h${nivel} id="${esc(slugificar(m[2]))}">${inline(m[2], ctx)}</h${nivel}>\n`, fim: i + 1 };
}

function lerDivisoria(linhas, i) {
  return /^---+\s*$/.test(linhas[i]) ? { html: '<hr>\n', fim: i + 1 } : null;
}

/** Bloco de citação; se a primeira linha for [!dica], [!nota] ou [!atencao], vira um aviso. */
function lerCitacao(linhas, i, ctx) {
  let fim = i;
  while (fim < linhas.length && linhas[fim].startsWith('>')) fim += 1;
  if (fim === i) return null;
  const corpo = linhas.slice(i, fim).map(l => l.replace(/^>\s?/, ''));
  const marca = /^\[!(dica|nota|atencao)\]\s*(.*)$/.exec(corpo[0]);
  if (!marca) return { html: `<blockquote>${renderLinhas(corpo, ctx)}</blockquote>\n`, fim };
  corpo[0] = marca[2];
  const rotulo = `<p class="aviso-rotulo">${ROTULOS[marca[1]]}</p>`;
  return { html: `<aside class="aviso aviso-${marca[1]}">${rotulo}${renderLinhas(corpo, ctx)}</aside>\n`, fim };
}

const celulas = linha =>
  linha
    .trim()
    .replace(/^\||\|$/g, '')
    .split(/(?<!\\)\|/)
    .map(c => c.trim().replace(/\\\|/g, '|'));

function lerTabela(linhas, i, ctx) {
  if (!RE_LINHA_DE_TABELA.test(linhas[i]) || !/^\|[\s:|-]+\|\s*$/.test(linhas[i + 1] ?? '')) return null;
  const cab = celulas(linhas[i]);
  let fim = i + 2;
  let corpo = '';
  for (; fim < linhas.length && RE_LINHA_DE_TABELA.test(linhas[fim]); fim += 1) {
    const cs = celulas(linhas[fim]);
    corpo += `<tr>${cab.map((_, k) => `<td>${inline(cs[k] ?? '', ctx)}</td>`).join('')}</tr>\n`;
  }
  const topo = `<tr>${cab.map(c => `<th scope="col">${inline(c, ctx)}</th>`).join('')}</tr>`;
  return {
    html: `<div class="tabela-rolavel" tabindex="0" role="region" aria-label="Tabela"><table><thead>${topo}</thead><tbody>\n${corpo}</tbody></table></div>\n`,
    fim,
  };
}

/** Põe a linha na lista que está sendo lida. Devolve false quando a linha já não faz parte dela. */
function acrescentarNaLista(itens, linha, ordenada) {
  const m = RE_ITEM.exec(linha);
  const ultimo = itens[itens.length - 1];
  if (m && m[1].length === 0 && /\d/.test(m[2]) === ordenada) itens.push({ texto: [m[3]], filhos: [] });
  else if (m && m[1].length >= 2) ultimo.filhos.push(linha.slice(Math.min(m[1].length, 4)));
  else if (!/^\s{2,}\S/.test(linha)) return false;
  else if (ultimo.filhos.length) ultimo.filhos.push(`  ${linha.trim()}`);
  else ultimo.texto.push(linha.trim());
  return true;
}

function lerLista(linhas, i, ctx) {
  const primeiro = RE_ITEM.exec(linhas[i]);
  if (!primeiro || primeiro[1].length > 0) return null;
  const ordenada = /\d/.test(primeiro[2]);
  const itens = [];
  let fim = i;
  while (fim < linhas.length && acrescentarNaLista(itens, linhas[fim], ordenada)) fim += 1;
  const tag = ordenada ? 'ol' : 'ul';
  const htmlDoItem = it =>
    `<li>${inline(it.texto.join(' '), ctx)}${it.filhos.length ? renderLinhas(it.filhos, ctx) : ''}</li>`;
  return { html: `<${tag}>\n${itens.map(htmlDoItem).join('\n')}\n</${tag}>\n`, fim };
}

/** Último da fila: aceita qualquer linha e vai até uma linha vazia ou o começo de outro bloco. */
function lerParagrafo(linhas, i, ctx) {
  const acaba = l => vazia(l) || /^(#{1,4}\s|>|---+\s*$)/.test(l);
  let fim = i;
  while (fim < linhas.length && !acaba(linhas[fim]) && !(fim > i && RE_ITEM_SEM_RECUO.test(linhas[fim]))) fim += 1;
  const texto = linhas
    .slice(i, fim)
    .map(l => l.trim())
    .join(' ');
  return { html: `<p>${inline(texto, ctx)}</p>\n`, fim };
}

const LEITORES = [lerTitulo, lerDivisoria, lerCitacao, lerTabela, lerLista, lerParagrafo];

function renderLinhas(linhas, ctx) {
  let html = '';
  let i = 0;
  while (i < linhas.length) {
    if (vazia(linhas[i])) {
      i += 1;
      continue;
    }
    let bloco = null;
    for (const ler of LEITORES) {
      bloco = ler(linhas, i, ctx);
      if (bloco) break;
    }
    html += bloco.html;
    i = bloco.fim;
  }
  return html;
}

/**
 * Converte Markdown em HTML.
 * @param ctx { base, codigo?: (info, texto, linha) => string }
 */
export const markdown = (texto, ctx = {}) => markdownDeBlocos(separarCercas(texto), ctx);

/** Igual a markdown(), mas para blocos já separados por separarCercas(). */
export function markdownDeBlocos(blocos, ctx = {}) {
  let html = '';
  for (const bloco of blocos) {
    if (bloco.tipo === 'codigo') {
      html += ctx.codigo
        ? ctx.codigo(bloco.info, bloco.texto, bloco.linha)
        : `<pre class="codigo"><code>${esc(bloco.texto)}</code></pre>\n`;
    } else {
      html += renderLinhas(bloco.linhas, ctx);
    }
  }
  return html;
}

/** Texto puro de uma lista de blocos (ignora blocos de código). */
export function textoDeBlocos(blocos) {
  return textoPuro(
    blocos
      .filter(b => b.tipo === 'linhas')
      .map(b => b.linhas.join('\n'))
      .join('\n')
  );
}
