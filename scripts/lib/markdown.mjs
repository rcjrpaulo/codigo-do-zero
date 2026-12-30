// Markdown próprio, pequeno e seguro: tudo é escapado; nenhum HTML do autor passa direto
// (a única exceção é <kbd>tecla</kbd>, reconhecida por padrão e remontada pelo gerador).
import { esc, urlSegura } from '../../src/js/nucleo/escape.js';

export function slugificar(texto) {
  return String(texto)
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const RE_INLINE = /`([^`\n]+)`|\[([^\]\n]+)\]\(([^)\s]+)\)|\*\*([^\n]+?)\*\*|\*(?!\s)([^*\n]+?)(?<!\s)\*|<kbd>([^<>\n]{1,24})<\/kbd>/g;

/**
 * @param ctx { base: string (basePath), aoLink?: (url) => void }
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
      const rotulo = inline(m[2], { ...ctx, semLinks: true });
      if (ctx.semLinks) { html += rotulo; continue; }
      if (ctx.aoLink) ctx.aoLink(url);
      if (url.startsWith('/')) html += `<a href="${esc(base + url)}">${rotulo}</a>`;
      else if (url.startsWith('#') || url.startsWith('mailto:')) html += `<a href="${esc(url)}">${rotulo}</a>`;
      else html += `<a href="${esc(url)}" rel="noopener noreferrer" target="_blank">${rotulo}<span class="so-leitor"> (abre em nova aba)</span></a>`;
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
      while (i < linhas.length && !(linhas[i].startsWith(cerca) && linhas[i].trim() === cerca)) { corpo.push(linhas[i]); i += 1; }
      if (i >= linhas.length) throw new Error(`bloco de código aberto na linha ${linhaInicial + inicio} e nunca fechado`);
      blocos.push({ tipo: 'codigo', info, texto: corpo.join('\n'), linha: linhaInicial + inicio });
      atual = null;
      continue;
    }
    if (!atual) { atual = { tipo: 'linhas', linhas: [], linha: linhaInicial + i }; blocos.push(atual); }
    atual.linhas.push(linhas[i]);
  }
  return blocos;
}

const ROTULOS = { dica: 'Dica', nota: 'Nota', atencao: 'Atenção' };

function renderLinhas(linhas, ctx) {
  let html = '';
  let i = 0;
  const vazia = (l) => l.trim() === '';
  while (i < linhas.length) {
    const l = linhas[i];
    if (vazia(l)) { i += 1; continue; }

    const titulo = /^(#{2,4})\s+(.+?)\s*$/.exec(l);
    if (titulo) {
      const nivel = titulo[1].length;
      const id = (ctx.prefixoId || '') + slugificar(titulo[2]);
      if (ctx.aoTitulo) ctx.aoTitulo({ nivel, texto: textoPuro(titulo[2]), id });
      html += `<h${nivel} id="${esc(id)}">${inline(titulo[2], ctx)}</h${nivel}>\n`;
      i += 1;
      continue;
    }
    if (/^#\s/.test(l)) throw new Error('não use título de nível 1 (#) no conteúdo: o título da página vem do front matter');

    if (/^---+\s*$/.test(l)) { html += '<hr>\n'; i += 1; continue; }

    if (l.startsWith('>')) {
      const corpo = [];
      while (i < linhas.length && linhas[i].startsWith('>')) { corpo.push(linhas[i].replace(/^>\s?/, '')); i += 1; }
      const marca = /^\[!(dica|nota|atencao)\]\s*(.*)$/.exec(corpo[0] || '');
      if (marca) {
        corpo[0] = marca[2];
        html += `<aside class="aviso aviso-${marca[1]}"><p class="aviso-rotulo">${ROTULOS[marca[1]]}</p>${renderLinhas(corpo, ctx)}</aside>\n`;
      } else {
        html += `<blockquote>${renderLinhas(corpo, ctx)}</blockquote>\n`;
      }
      continue;
    }

    if (/^\|.*\|\s*$/.test(l) && i + 1 < linhas.length && /^\|[\s:|-]+\|\s*$/.test(linhas[i + 1])) {
      const celulas = (linha) => linha.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map((c) => c.trim().replace(/\\\|/g, '|'));
      const cab = celulas(l);
      i += 2;
      let corpo = '';
      while (i < linhas.length && /^\|.*\|\s*$/.test(linhas[i])) {
        const cs = celulas(linhas[i]);
        corpo += `<tr>${cab.map((_, k) => `<td>${inline(cs[k] ?? '', ctx)}</td>`).join('')}</tr>\n`;
        i += 1;
      }
      html += `<div class="tabela-rolavel" tabindex="0" role="region" aria-label="Tabela"><table><thead><tr>${cab.map((c) => `<th scope="col">${inline(c, ctx)}</th>`).join('')}</tr></thead><tbody>\n${corpo}</tbody></table></div>\n`;
      continue;
    }

    const reItem = /^(\s*)([-+]|\d+\.)\s+(.*)$/;
    const primeiro = reItem.exec(l);
    if (primeiro && primeiro[1].length === 0) {
      const ordenada = /\d/.test(primeiro[2]);
      const itens = [];
      while (i < linhas.length) {
        const m = reItem.exec(linhas[i]);
        if (m && m[1].length === 0 && /\d/.test(m[2]) === ordenada) {
          itens.push({ texto: [m[3]], filhos: [] });
          i += 1;
        } else if (m && m[1].length >= 2 && itens.length) {
          itens[itens.length - 1].filhos.push(linhas[i].slice(Math.min(m[1].length, 4)));
          i += 1;
        } else if (!vazia(linhas[i]) && /^\s{2,}\S/.test(linhas[i]) && itens.length) {
          const alvo = itens[itens.length - 1];
          if (alvo.filhos.length) alvo.filhos.push(linhas[i].trim()); else alvo.texto.push(linhas[i].trim());
          i += 1;
        } else {
          break;
        }
      }
      const tag = ordenada ? 'ol' : 'ul';
      html += `<${tag}>\n${itens.map((it) => `<li>${inline(it.texto.join(' '), ctx)}${it.filhos.length ? renderLinhas(it.filhos, ctx) : ''}</li>`).join('\n')}\n</${tag}>\n`;
      continue;
    }

    const par = [];
    while (i < linhas.length && !vazia(linhas[i]) && !/^(#{1,4}\s|>|---+\s*$)/.test(linhas[i]) && !(par.length && reItem.test(linhas[i]) && /^([-+]|\d+\.)\s/.test(linhas[i]))) {
      par.push(linhas[i].trim());
      i += 1;
    }
    html += `<p>${inline(par.join(' '), ctx)}</p>\n`;
  }
  return html;
}

/**
 * Converte Markdown em HTML.
 * @param ctx { base, prefixoId?, aoTitulo?, aoLink?, codigo?: (info, texto, linha) => string }
 */
export function markdown(texto, ctx = {}) {
  let html = '';
  for (const bloco of separarCercas(texto)) {
    if (bloco.tipo === 'codigo') {
      html += ctx.codigo ? ctx.codigo(bloco.info, bloco.texto, bloco.linha) : `<pre class="codigo"><code>${esc(bloco.texto)}</code></pre>\n`;
    } else {
      html += renderLinhas(bloco.linhas, ctx);
    }
  }
  return html;
}

/** Igual a markdown(), mas para blocos já separados por separarCercas(). */
export function markdownDeBlocos(blocos, ctx = {}) {
  let html = '';
  for (const bloco of blocos) {
    if (bloco.tipo === 'codigo') {
      html += ctx.codigo ? ctx.codigo(bloco.info, bloco.texto, bloco.linha) : `<pre class="codigo"><code>${esc(bloco.texto)}</code></pre>\n`;
    } else {
      html += renderLinhas(bloco.linhas, ctx);
    }
  }
  return html;
}

/** Texto puro de uma lista de blocos (ignora blocos de código). */
export function textoDeBlocos(blocos) {
  return textoPuro(blocos.filter((b) => b.tipo === 'linhas').map((b) => b.linhas.join('\n')).join('\n'));
}
