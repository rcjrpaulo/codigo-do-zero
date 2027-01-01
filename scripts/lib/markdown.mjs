// Our own small and safe Markdown: everything is escaped; no HTML from the author goes straight through
// (the only exception is <kbd>key</kbd>, recognized by pattern and rebuilt by the generator).
import { esc, safeUrl } from '../../src/js/core/escape.js';

export function slugify(text) {
  return String(text)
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
export function inline(text, ctx = {}) {
  const base = ctx.base || '';
  let html = '';
  let last = 0;
  RE_INLINE.lastIndex = 0;
  const s = String(text);
  for (let m = RE_INLINE.exec(s); m; m = RE_INLINE.exec(s)) {
    html += esc(s.slice(last, m.index));
    last = m.index + m[0].length;
    if (m[1] !== undefined) {
      html += `<code>${esc(m[1])}</code>`;
    } else if (m[2] !== undefined) {
      const url = safeUrl(m[3]);
      if (!url) throw new Error(`link not allowed in the content: ${m[3]}`);
      const label = inline(m[2], ctx);
      if (url.startsWith('/')) html += `<a href="${esc(base + url)}">${label}</a>`;
      else if (url.startsWith('#') || url.startsWith('mailto:')) html += `<a href="${esc(url)}">${label}</a>`;
      else
        html += `<a href="${esc(url)}" rel="noopener noreferrer" target="_blank">${label}<span class="sr-only"> (abre em nova aba)</span></a>`;
    } else if (m[4] !== undefined) {
      html += `<strong>${inline(m[4], ctx)}</strong>`;
    } else if (m[5] !== undefined) {
      html += `<em>${inline(m[5], ctx)}</em>`;
    } else if (m[6] !== undefined) {
      html += `<kbd>${esc(m[6])}</kbd>`;
    }
    RE_INLINE.lastIndex = last;
  }
  return html + esc(s.slice(last));
}

/** Plain text (for the meta description, JSON-LD etc.). */
export function plainText(md) {
  return String(md)
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`\n]+)`/g, '$1')
    .replace(/\[([^\]\n]+)\]\(([^)\s]+)\)/g, '$1')
    .replace(/\*\*([^\n]+?)\*\*/g, '$1')
    .replace(/\*(?!\s)([^*\n]+?)(?<!\s)\*/g, '$1')
    .replace(/<\/?kbd>/g, '')
    .replace(/^\s*(#{1,6}|>|[-+]|\d+\.)\s+/gm, '')
    .replace(/\[!(tip|note|warning)\]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

const RE_FENCE = /^(`{3,})\s*(.*)$/;

/**
 * Splits the text into top-level blocks.
 * @returns Array<{type:'code', info:string, text:string, line:number} | {type:'lines', lines:string[], line:number}>
 */
export function splitFences(text, startLine = 1) {
  const lines = String(text).replace(/\r\n?/g, '\n').split('\n');
  const blocks = [];
  let current = null;
  for (let i = 0; i < lines.length; i += 1) {
    const m = RE_FENCE.exec(lines[i]);
    if (m) {
      const fence = m[1];
      const info = m[2].trim();
      const start = i;
      const body = [];
      i += 1;
      while (i < lines.length && !(lines[i].startsWith(fence) && lines[i].trim() === fence)) {
        body.push(lines[i]);
        i += 1;
      }
      if (i >= lines.length) throw new Error(`code block opened on line ${startLine + start} and never closed`);
      blocks.push({ type: 'code', info, text: body.join('\n'), line: startLine + start });
      current = null;
      continue;
    }
    if (!current) {
      current = { type: 'lines', lines: [], line: startLine + i };
      blocks.push(current);
    }
    current.lines.push(lines[i]);
  }
  return blocks;
}

const LABELS = { tip: 'Dica', note: 'Nota', warning: 'Atenção' };

const isBlank = l => l.trim() === '';
const RE_TABLE_ROW = /^\|.*\|\s*$/;
const RE_ITEM = /^(\s*)([-+]|\d+\.)\s+(.*)$/;
const RE_UNINDENTED_ITEM = /^([-+]|\d+\.)\s/;

// Each reader gets the lines from `i` onwards. If the line starts its block, it returns the HTML and the
// next position: { html, end }. Otherwise it returns null and the next reader tries.

function readHeading(lines, i, ctx) {
  const m = /^(#{2,4})\s+(.+?)\s*$/.exec(lines[i]);
  if (!m && /^#\s/.test(lines[i]))
    throw new Error('do not use a level 1 heading (#) in the content: the page title comes from the front matter');
  // Without this error the line would belong to no block and the reading would never get past it.
  if (/^#{2,4}\s$/.test(lines[i])) throw new Error('heading without text in the content');
  if (!m) return null;
  const level = m[1].length;
  return { html: `<h${level} id="${esc(slugify(m[2]))}">${inline(m[2], ctx)}</h${level}>\n`, end: i + 1 };
}

function readRule(lines, i) {
  return /^---+\s*$/.test(lines[i]) ? { html: '<hr>\n', end: i + 1 } : null;
}

/** Quote block; if the first line is [!tip], [!note] or [!warning], it becomes a callout. */
function readQuote(lines, i, ctx) {
  let end = i;
  while (end < lines.length && lines[end].startsWith('>')) end += 1;
  if (end === i) return null;
  const body = lines.slice(i, end).map(l => l.replace(/^>\s?/, ''));
  const callout = /^\[!(tip|note|warning)\]\s*(.*)$/.exec(body[0]);
  if (!callout) return { html: `<blockquote>${renderLines(body, ctx)}</blockquote>\n`, end };
  body[0] = callout[2];
  const label = `<p class="callout-label">${LABELS[callout[1]]}</p>`;
  return { html: `<aside class="callout callout-${callout[1]}">${label}${renderLines(body, ctx)}</aside>\n`, end };
}

const cells = line =>
  line
    .trim()
    .replace(/^\||\|$/g, '')
    .split(/(?<!\\)\|/)
    .map(c => c.trim().replace(/\\\|/g, '|'));

function readTable(lines, i, ctx) {
  if (!RE_TABLE_ROW.test(lines[i]) || !/^\|[\s:|-]+\|\s*$/.test(lines[i + 1] ?? '')) return null;
  const header = cells(lines[i]);
  let end = i + 2;
  let body = '';
  for (; end < lines.length && RE_TABLE_ROW.test(lines[end]); end += 1) {
    const cs = cells(lines[end]);
    body += `<tr>${header.map((_, k) => `<td>${inline(cs[k] ?? '', ctx)}</td>`).join('')}</tr>\n`;
  }
  const top = `<tr>${header.map(c => `<th scope="col">${inline(c, ctx)}</th>`).join('')}</tr>`;
  return {
    html: `<div class="scrollable-table" tabindex="0" role="region" aria-label="Tabela"><table><thead>${top}</thead><tbody>\n${body}</tbody></table></div>\n`,
    end,
  };
}

/** Puts the line in the list being read. Returns false when the line is no longer part of it. */
function appendToList(items, line, ordered) {
  const m = RE_ITEM.exec(line);
  const last = items[items.length - 1];
  if (m && m[1].length === 0 && /\d/.test(m[2]) === ordered) items.push({ text: [m[3]], children: [] });
  else if (m && m[1].length >= 2) last.children.push(line.slice(Math.min(m[1].length, 4)));
  else if (!/^\s{2,}\S/.test(line)) return false;
  else if (last.children.length) last.children.push(`  ${line.trim()}`);
  else last.text.push(line.trim());
  return true;
}

function readList(lines, i, ctx) {
  const first = RE_ITEM.exec(lines[i]);
  if (!first || first[1].length > 0) return null;
  const ordered = /\d/.test(first[2]);
  const items = [];
  let end = i;
  while (end < lines.length && appendToList(items, lines[end], ordered)) end += 1;
  const tag = ordered ? 'ol' : 'ul';
  const itemHtml = it =>
    `<li>${inline(it.text.join(' '), ctx)}${it.children.length ? renderLines(it.children, ctx) : ''}</li>`;
  return { html: `<${tag}>\n${items.map(itemHtml).join('\n')}\n</${tag}>\n`, end };
}

/** Last in the queue: accepts any line and goes up to an empty line or the start of another block. */
function readParagraph(lines, i, ctx) {
  const isEnd = l => isBlank(l) || /^(#{1,4}\s|>|---+\s*$)/.test(l);
  let end = i;
  while (end < lines.length && !isEnd(lines[end]) && !(end > i && RE_UNINDENTED_ITEM.test(lines[end]))) end += 1;
  const text = lines
    .slice(i, end)
    .map(l => l.trim())
    .join(' ');
  return { html: `<p>${inline(text, ctx)}</p>\n`, end };
}

const READERS = [readHeading, readRule, readQuote, readTable, readList, readParagraph];

function renderLines(lines, ctx) {
  let html = '';
  let i = 0;
  while (i < lines.length) {
    if (isBlank(lines[i])) {
      i += 1;
      continue;
    }
    let block = null;
    for (const read of READERS) {
      block = read(lines, i, ctx);
      if (block) break;
    }
    html += block.html;
    i = block.end;
  }
  return html;
}

/**
 * Converts Markdown into HTML.
 * @param ctx { base, code?: (info, text, line) => string }
 */
export const markdown = (text, ctx = {}) => blocksToMarkdown(splitFences(text), ctx);

/** Same as markdown(), but for blocks already split by splitFences(). */
export function blocksToMarkdown(blocks, ctx = {}) {
  let html = '';
  for (const block of blocks) {
    if (block.type === 'code') {
      html += ctx.code
        ? ctx.code(block.info, block.text, block.line)
        : `<pre class="code"><code>${esc(block.text)}</code></pre>\n`;
    } else {
      html += renderLines(block.lines, ctx);
    }
  }
  return html;
}

/** Plain text of a list of blocks (ignores code blocks). */
export function blocksText(blocks) {
  return plainText(
    blocks
      .filter(b => b.type === 'lines')
      .map(b => b.lines.join('\n'))
      .join('\n')
  );
}
