// Simple code editor: <textarea> with line numbers, Tab to indent and an Enter that keeps the indentation.
// Designed for phones: no dependencies, no automatic line wrapping, 16px font (iOS does not zoom in).
import { el } from './dom.js';

const INDENT = '    ';
const MAX_VISIBLE_LINES = 24;

function createElements(label) {
  const root = el('div', 'editor');
  const numbers = el('div', 'editor-lines');
  numbers.setAttribute('aria-hidden', 'true');
  const mark = el('div', 'editor-mark');
  mark.hidden = true;
  const area = el('textarea', 'editor-text');
  area.spellcheck = false;
  const attributes = {
    autocapitalize: 'off',
    autocomplete: 'off',
    autocorrect: 'off',
    wrap: 'off',
    'aria-label': label || 'Editor de código Python',
  };
  for (const [name, value] of Object.entries(attributes)) area.setAttribute(name, value);
  area.maxLength = 20000;
  const help = el('p', 'editor-help', 'Tab recua o código. Para sair do editor pelo teclado: Esc e depois Tab.');
  help.id = `editor-help-${Math.random().toString(36).slice(2, 8)}`;
  area.setAttribute('aria-describedby', help.id);
  const body = el('div', 'editor-body');
  body.append(numbers, mark, area);
  root.append(body, help);
  return { root, numbers, mark, area };
}

/** Position of line `n` (1 = first) in the visible area, or null when it is not in view. */
function linePosition(area, n) {
  if (!Number.isInteger(n) || n < 1) return null;
  const style = window.getComputedStyle(area);
  const height = parseFloat(style.lineHeight) || 24;
  const y = (parseFloat(style.paddingTop) || 0) + (n - 1) * height - area.scrollTop;
  return y < 0 || y > area.clientHeight - height / 2 ? null : { y, height };
}

// ---------- keyboard ----------

const lineStart = area => area.value.slice(0, area.selectionStart).lastIndexOf('\n') + 1;
const lineUpToCursor = area => area.value.slice(lineStart(area), area.selectionStart);
const withoutSelection = area => area.selectionStart === area.selectionEnd;

/** Replaces the selection with `text` through the browser command, which keeps undo working (Ctrl+Z). */
function insertWithUndo(area, text) {
  try {
    if (text !== '') return document.execCommand('insertText', false, text);
    // Empty text = just delete the selection ("insertText" with empty text deletes extra characters in Chrome).
    return withoutSelection(area) || document.execCommand('delete');
  } catch {
    return false;
  }
}

function insert(area, text) {
  area.focus();
  if (insertWithUndo(area, text)) return;
  // Plan B, without undo: the event notifies the editor, as the browser command would.
  area.setRangeText(text, area.selectionStart, area.selectionEnd, 'end');
  area.dispatchEvent(new Event('input', { bubbles: true }));
}

/** Indents (or outdents) every line touched by the selection. */
function indentBlock(area, outdent) {
  const v = area.value;
  const start = lineStart(area);
  const newline = v.indexOf('\n', Math.max(area.selectionEnd - 1, area.selectionStart));
  const end = newline === -1 ? v.length : newline;
  const fresh = v
    .slice(start, end)
    .split('\n')
    .map(l => (outdent ? l.replace(/^( {1,4}|\t)/, '') : INDENT + l))
    .join('\n');
  area.setSelectionRange(start, end);
  insert(area, fresh);
  area.setSelectionRange(start, start + fresh.length);
}

function tab(area, ev) {
  ev.preventDefault();
  const multiLine = area.value.slice(area.selectionStart, area.selectionEnd).includes('\n');
  if (ev.shiftKey || multiLine) indentBlock(area, ev.shiftKey);
  else insert(area, ' '.repeat(4 - (lineUpToCursor(area).length % 4)));
}

/** New line with the same indentation as the previous one, plus one more level after ":". */
function enter(area, ev) {
  if (ev.shiftKey || ev.ctrlKey || ev.metaKey) return;
  const line = lineUpToCursor(area);
  const indent = /^[ \t]*/.exec(line)[0] + (/:\s*(#.*)?$/.test(line) ? INDENT : '');
  ev.preventDefault();
  insert(area, `\n${indent}`);
}

/** In the middle of the indentation, deletes back to the previous four-space stop. */
function backspace(area, ev) {
  if (!withoutSelection(area)) return;
  const line = lineUpToCursor(area);
  if (!/^ +$/.test(line)) return;
  const erase = line.length % 4 || 4;
  if (erase === 1) return;
  ev.preventDefault();
  area.setSelectionRange(area.selectionStart - erase, area.selectionStart);
  insert(area, '');
}

/** Esc followed by Tab lets focus leave the editor: without this, keyboard-only users would be trapped in it. */
function wireKeyboard(area) {
  let leaveWithTab = false;
  area.addEventListener('keydown', ev => {
    if (ev.isComposing) return;
    const leaked = leaveWithTab;
    leaveWithTab = ev.key === 'Escape';
    if (ev.key === 'Tab' && !ev.ctrlKey && !ev.altKey && !ev.metaKey) {
      if (!leaked) tab(area, ev);
    } else if (ev.key === 'Enter') enter(area, ev);
    else if (ev.key === 'Backspace') backspace(area, ev);
  });
}

// ---------- editor ----------

/**
 * @param {{code?: string, label?: string, minLines?: number, onChange?: (code:string)=>void}} opts
 */
export function createEditor(opts = {}) {
  const { root, numbers, mark, area } = createElements(opts.label);
  const minLines = opts.minLines || 3;

  function refresh() {
    const lines = area.value.split('\n').length;
    numbers.textContent = Array.from({ length: lines }, (_, i) => `${i + 1}\n`).join('');
    area.rows = Math.max(minLines, Math.min(lines, MAX_VISIBLE_LINES));
    numbers.scrollTop = area.scrollTop;
  }

  wireKeyboard(area);
  area.addEventListener('input', () => {
    mark.hidden = true;
    refresh();
    if (opts.onChange) opts.onChange(area.value);
  });
  area.addEventListener('scroll', () => {
    numbers.scrollTop = area.scrollTop;
    mark.hidden = true;
  });

  area.value = opts.code || '';
  refresh();

  return {
    el: root,
    area,
    get value() {
      return area.value;
    },
    set value(v) {
      area.value = String(v ?? '');
      mark.hidden = true;
      refresh();
    },
    focus() {
      area.focus();
    },
    /** Highlights the error line (1 = first). */
    markLine(n) {
      const position = linePosition(area, n);
      mark.hidden = !position;
      if (!position) return;
      mark.style.top = `${position.y}px`;
      mark.style.height = `${position.height}px`;
    },
  };
}
