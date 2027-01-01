// What the workbench shows: the live output, the explanation of errors and the grading result.
import { el } from '../dom.js';
import { gradeTestCase } from '../core/grading.js';
import { explainError } from '../core/python-errors.js';

const data = document.documentElement.dataset;
const ERROR_PAGES = new Set((data.errorPages || '').split(' ').filter(Boolean));
const SCREEN_LIMIT = 60000;

function pageLink(e) {
  const p = el('p');
  const a = el('a', '', `Entenda o ${e.type}`);
  a.href = `${data.base || ''}/erros-do-python/${e.page}/`;
  p.append(a);
  return p;
}

/** The error as Python showed it, followed by the explanation in Portuguese. Also returns the error line. */
function errorBlock(error, rawText) {
  const raw = el('pre', 'output output-error', rawText);
  raw.tabIndex = 0;
  const e = explainError(error);
  const box = el('div', 'error-explained');
  const title = el('p', 'error-title', e.title);
  if (e.line) title.append(' ', el('span', 'error-line', `linha ${e.line}`));
  box.append(title, el('p', '', e.explanation));
  if (e.hints.length) {
    const ul = el('ul');
    ul.append(...e.hints.map(d => el('li', '', d)));
    box.append(ul);
  }
  if (e.page && ERROR_PAGES.has(e.page)) box.append(pageLink(e));
  return { parts: [raw, box], line: e.line };
}

export function createPanel() {
  const root = el('div', 'lab-output');
  root.setAttribute('aria-live', 'polite');
  root.append(el('p', 'output-label', 'Saída'));
  const pre = el('pre', 'output');
  pre.tabIndex = 0;
  const extra = el('div', 'lab-output-extra');
  root.append(pre, extra);
  let total = 0;
  let truncated = false;
  return {
    el: root,
    clean() {
      pre.textContent = '';
      extra.textContent = '';
      total = 0;
      truncated = false;
      pre.hidden = false;
    },
    event(type, text) {
      if (truncated) return;
      total += text.length;
      if (total > SCREEN_LIMIT) {
        truncated = true;
        return;
      }
      if (type === 'output' || type === 'prompt') {
        const last = pre.lastChild;
        if (last && last.nodeType === Node.TEXT_NODE) last.appendData(text);
        else pre.append(document.createTextNode(text));
      } else {
        pre.append(el('span', type === 'input' ? 'typed' : 'output-stderr', text));
      }
      pre.scrollTop = pre.scrollHeight;
    },
    notice(text, className = 'output-notice') {
      extra.append(el('p', className, text));
    },
    error(error) {
      const { parts, line } = errorBlock(error, error.text || `${error.type}: ${error.message}`);
      extra.append(...parts);
      return line;
    },
    empty() {
      if (!pre.textContent) {
        pre.hidden = true;
        extra.prepend(el('p', 'output-empty', '(este programa não mostrou nada na tela)'));
      }
    },
  };
}

// ---------- grading ----------

const STATUSES = { ok: 'Passou', 'not-run': 'Não rodou' };

function judge(testCase, r) {
  if (r?.notRun) return { passed: false, reason: 'not-run', message: '' };
  if (r?.interrupted) return { passed: false, reason: 'timeout', message: 'Você interrompeu a correção.' };
  return gradeTestCase(testCase, r);
}

function comparison(testCase, v) {
  const dl = el('dl');
  const par = (term, text) => {
    const pre = el('pre', 'output', text);
    pre.tabIndex = 0;
    const dd = el('dd');
    dd.append(pre);
    dl.append(el('dt', '', term), dd);
  };
  if (testCase.input && testCase.input.length) par('Entradas usadas', testCase.input.join('\n'));
  if (v.expected !== undefined) par('Esperado', v.expected || '(nada)');
  if (v.actual !== undefined) par('Seu programa mostrou', v.actual || '(nada)');
  return dl;
}

function details(testCase, v, { open, markLine }) {
  const det = el('details', 'test-case-detail');
  det.open = open;
  det.append(el('summary', '', 'Ver detalhes'), comparison(testCase, v));
  if (v.error) {
    const { parts, line } = errorBlock(v.error, v.error.text || '');
    det.append(...parts);
    if (open && line && v.error.phase === 'program') markLine(line);
  }
  return det;
}

function testCaseItem(testCase, v, opts) {
  const li = el('li', v.passed ? 'test-case-ok' : 'test-case-failed');
  const header = el('p', 'test-case-header');
  header.append(
    el('span', 'test-case-mark', STATUSES[v.reason] || 'Não passou'),
    ' ',
    el('span', 'test-case-name', testCase.name)
  );
  li.append(header);
  if (!v.passed && v.reason !== 'not-run')
    li.append(el('p', 'test-case-message', v.message), details(testCase, v, opts));
  return li;
}

function summaryText(passed, total) {
  if (passed < total)
    return `Ainda não. Seu código passou em ${passed} de ${total} ${total === 1 ? 'teste' : 'testes'}.`;
  return total === 1 ? 'Muito bem! Seu código passou no teste.' : `Muito bem! Seu código passou nos ${total} testes.`;
}

/**
 * Puts the result in `box`. Only the first failed test case comes open, with the error line marked in the editor.
 * @returns {{everything: boolean, summary: HTMLElement}}
 */
export function showGrading(box, testCases, results, markLine) {
  const verdicts = testCases.map((t, i) => judge(t, results[i]));
  const passed = verdicts.filter(v => v.passed).length;
  const everything = passed === testCases.length;
  const firstFailure = verdicts.findIndex(v => !v.passed && v.reason !== 'not-run');
  const summary = el(
    'p',
    `test-case-summary ${everything ? 'summary-ok' : 'summary-failed'}`,
    summaryText(passed, testCases.length)
  );
  const list = el('ol', 'test-case-list');
  list.append(...testCases.map((t, i) => testCaseItem(t, verdicts[i], { open: i === firstFailure, markLine })));
  box.append(summary, list);
  return { everything, summary };
}
