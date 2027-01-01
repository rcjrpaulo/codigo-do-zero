// The "workbench": editor, inputs, buttons, output and grading of a code block on the page.
import { saveDraft, readDraft, removeDraft } from '../storage.js';
import { button, el } from '../dom.js';
import { createEditor } from '../editor.js';
import { RUN_LIMIT_MS, onStateChange, busy, stop, isPythonLoaded, run, runTestCases } from '../runner.js';
import { CODE_LIMIT, filesToRun, inputLines, buildRequest } from '../core/grading.js';
import { createPanel, showGrading } from './output.js';

const PYTHON_SIZE = document.documentElement.dataset.pythonSize || 'alguns';
const NO_PYTHON = 'Não foi possível carregar o Python. Confira sua conexão e tente de novo.';
const usesInputCall = code => /\binput\s*\(/.test(code);

function createInputsField(opts) {
  const box = el('div', 'lab-inputs');
  const area = el('textarea', 'inputs-text');
  area.id = `inputs-${Math.random().toString(36).slice(2, 8)}`;
  area.rows = Math.max(2, Math.min(6, (opts.inputs || '').split('\n').length));
  area.spellcheck = false;
  area.setAttribute('autocapitalize', 'off');
  area.setAttribute('autocomplete', 'off');
  area.maxLength = 4000;
  area.value = opts.inputs || '';
  const label = el('label', '', 'Entradas');
  label.htmlFor = area.id;
  label.append(el('span', 'note', ' (o que o programa vai ler com input(), uma resposta por linha)'));
  box.append(label, area);
  box.hidden = !(opts.showInputs || opts.inputs);
  return { box, area };
}

/** Tells the student that the program's folder already has the files the exercise asks to read. */
function createFilesNote(files) {
  const note = el('p', 'note lab-files');
  note.hidden = !files;
  if (files) {
    const names = Object.keys(files);
    note.textContent = `Ao tocar em Rodar, a pasta do programa já tem ${names.length > 1 ? 'os arquivos' : 'o arquivo'} ${names.join(', ')}, igual ao de um dos testes.`;
  }
  return note;
}

/** Buttons that do not apply to the workbench are null. */
function createButtons(opts) {
  const buttons = {
    run: button('Rodar', 'button-run'),
    verify: opts.verify ? button('Verificar', 'button-primary button-verify') : null,
    stop: button('Parar', 'button-danger button-stop'),
    edit: opts.editable ? null : button('Editar', 'button-light'),
    restore: button(opts.editable ? 'Recomeçar' : 'Restaurar', 'button-light'),
  };
  buttons.stop.hidden = true;
  buttons.restore.hidden = true;
  const bar = el('div', 'lab-buttons');
  bar.append(...Object.values(buttons).filter(Boolean));
  return { bar, ...buttons };
}

/**
 * Builds the workbench inside `lab`.
 * @param opts { code, inputs, showInputs, editable, draft, verify: {testCases, onComplete}, minLines }
 */
export function createWorkbench(lab, opts) {
  const b = {
    lab,
    opts,
    code: opts.code,
    editor: null,
    originalPre: lab.querySelector('pre.code'),
    static: lab.querySelector('[data-static]'), // output generated in the build; disappears on the first run
    inputs: createInputsField(opts),
    // Exercise that reads a file: Run uses the files of the first test case that brings any.
    files: opts.verify ? filesToRun(opts.verify.testCases) : null,
    buttons: createButtons(opts),
    state: el('p', 'lab-state'),
    panel: createPanel(),
    result: el('div', 'lab-result'),
  };
  b.state.setAttribute('role', 'status');
  b.result.setAttribute('aria-live', 'polite');
  b.panel.el.hidden = true;

  lab.append(b.inputs.box, createFilesNote(b.files), b.buttons.bar, b.state);
  if (b.static) lab.append(b.static);
  lab.append(b.panel.el, b.result);
  lab.classList.add('lab-ready');

  onStateChange(e => showState(b, e));
  b.buttons.run.addEventListener('click', () => execute(b));
  b.buttons.verify?.addEventListener('click', () => verify(b));
  b.buttons.stop.addEventListener('click', stop);
  b.buttons.edit?.addEventListener('click', () => {
    wireEditor(b);
    b.editor.focus();
  });
  b.buttons.restore.addEventListener('click', () => restore(b));

  b.code = (opts.draft && readDraft(opts.draft)) ?? opts.code;
  if (opts.editable) wireEditor(b);
}

/** Replaces the static code of the page with the editor. */
function wireEditor(b) {
  if (b.editor) return;
  b.editor = createEditor({
    code: b.code,
    minLines: b.opts.minLines || 3,
    onChange(value) {
      b.code = value;
      keepDraft(b);
      fitToCode(b);
    },
  });
  b.originalPre.replaceWith(b.editor.el);
  if (b.buttons.edit) b.buttons.edit.hidden = true;
  fitToCode(b);
}

function fitToCode(b) {
  b.buttons.restore.hidden = b.code === b.opts.code;
  if (usesInputCall(b.code)) b.inputs.box.hidden = false;
}

function keepDraft({ opts, code }) {
  if (!opts.draft) return;
  if (code === opts.code) removeDraft(opts.draft);
  else saveDraft(opts.draft, code);
}

function restore(b) {
  b.code = b.opts.code;
  if (b.editor) b.editor.value = b.opts.code;
  keepDraft(b);
  b.inputs.area.value = b.opts.inputs || '';
  b.buttons.restore.hidden = true;
  b.result.textContent = '';
  b.panel.el.hidden = true;
  b.state.textContent = '';
}

function showState({ lab, state }, e) {
  if (!lab.classList.contains('lab-running')) return;
  if (e === 'loading')
    state.textContent = `Preparando o Python… Na primeira vez o navegador baixa cerca de ${PYTHON_SIZE} MB. Depois fica guardado.`;
  else if (e === 'running') state.textContent = 'Rodando…';
}

function lock({ lab, buttons }, running) {
  buttons.run.disabled = running;
  if (buttons.verify) buttons.verify.disabled = running;
  buttons.stop.hidden = !running;
  lab.classList.toggle('lab-running', running);
}

function canRun({ code, state }) {
  if (code.length > CODE_LIMIT) state.textContent = 'O código ficou grande demais para rodar aqui.';
  else if (busy())
    state.textContent = 'Outro código está rodando nesta página. Espere terminar ou toque em Parar nele.';
  else return true;
  return false;
}

/** Clears the screen, locks the buttons, waits for `task` and unlocks. */
async function occupy(b, stateText, task) {
  b.static?.remove();
  b.result.textContent = '';
  b.editor?.markLine(0);
  lock(b, true);
  b.state.textContent = isPythonLoaded() ? stateText : 'Preparando o Python…';
  const r = await task();
  lock(b, false);
  b.state.textContent = '';
  return r;
}

async function execute(b) {
  if (!canRun(b)) return;
  const { panel } = b;
  panel.el.hidden = false;
  panel.clean();
  const request = { code: b.code, inputs: inputLines(b.inputs.area.value) };
  if (b.files) request.files = b.files;
  const r = await occupy(b, 'Rodando…', () => run(request, { onEvent: (t, s) => panel.event(t, s) }));

  const stopped = stopReason(r);
  if (stopped) panel.notice(stopped, r.interrupted ? 'output-notice' : 'output-notice output-timeout');
  if (r.error) {
    const line = panel.error(r.error);
    if (line) b.editor?.markLine(line);
    if (r.error.type === 'EOFError') b.inputs.box.hidden = false;
  } else if (!stopped) panel.empty();
}

/** Why the program did not reach the end; empty when it finished on its own (with or without an error). */
function stopReason(r) {
  if (r.timedOut)
    return `O programa passou de ${RUN_LIMIT_MS / 1000} segundos e foi interrompido. Se existe um while, confira se a condição dele deixa de ser verdadeira em algum momento.`;
  if (r.interrupted) return 'Programa interrompido por você.';
  if (r.failure)
    return `${NO_PYTHON} Se o problema continuar, o navegador pode ser antigo demais para rodar WebAssembly.`;
  if (r.output_truncated)
    return 'O programa mostrou texto demais e foi interrompido. Confira se algum laço não está repetindo sem parar.';
  return '';
}

async function verify(b) {
  if (!canRun(b)) return;
  const { testCases, onComplete } = b.opts.verify;
  b.panel.el.hidden = true;
  const results = await occupy(b, 'Corrigindo…', () => runTestCases(testCases.map(t => buildRequest(b.code, t))));
  if (results[0]?.failure) {
    b.result.append(el('p', 'output-notice output-timeout', NO_PYTHON));
    return;
  }
  const { everything, summary } = showGrading(b.result, testCases, results, line => b.editor.markLine(line));
  if (!results.some(r => r?.interrupted)) onComplete(everything, b.result);
  summary.tabIndex = -1;
  summary.focus({ preventScroll: true });
  summary.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}
