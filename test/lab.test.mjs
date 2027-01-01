// Code screens: examples, exercises, free interpreter, editor and the owner of the Web Worker.
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { openPage, settle, FakeWorker } from './support/browser.mjs';
import { buildSite } from './support/mini-site.mjs';

const site = buildSite('lab');
assert.equal(site.code, 0, site.text);
const LESSON = site.page('python/erros-sao-normais');
const SECOND = site.page('python/segunda-aula');
const FREE = site.page('interpretador-python-online');
const EXTRA = site.page('exercicios-de-python-resolvidos/facil-extra');
const XSS_TEXT = '<img src=x onerror=alert(1)>';

const output = (text, extra = {}) => ({
  output: text,
  events: [],
  error: null,
  call: null,
  files: {},
  output_truncated: false,
  inputs_used: 0,
  inputs_total: 0,
  ...extra,
});

/** Worker that answers right away: `run(request)` returns {events, result}; `testCase(request)` returns the result. */
function fakePython({ run = () => ({}), testCase } = {}) {
  return (w, msg) => {
    w.say({ type: 'loading' });
    w.say({ type: 'ready' });
    if (msg.type === 'run') {
      const { events = [], result = output('') } = run(msg.request);
      w.say({ type: 'start', id: msg.id });
      w.say({ type: 'events', id: msg.id, events });
      w.say({ type: 'end', id: msg.id, result });
    } else {
      msg.requests.forEach((p, i) => {
        w.say({ type: 'start', id: msg.id });
        w.say({ type: 'testCase', id: msg.id, index: i, result: testCase(p, i) });
      });
      w.say({ type: 'end', id: msg.id });
    }
  };
}

async function open(html, opts) {
  const pg = openPage(html, opts);
  const m = await pg.importModule('lab.js');
  m.init();
  pg.labs = pg.$$('[data-lab]');
  pg.node = (lab, s) => lab.querySelector(s);
  pg.run = async lab => {
    pg.click(lab.querySelector('.button-run'));
    await settle();
  };
  pg.verify = async lab => {
    pg.click(lab.querySelector('.button-verify'));
    await settle();
  };
  pg.panel = lab => lab.querySelector('.lab-output:not([data-static])');
  return pg;
}

beforeEach(() => FakeWorker.reset());

test('example: Run replaces the static output with the live output, always as text', async () => {
  const pg = await open(LESSON);
  const lab = pg.labs[0];
  assert.ok(lab.classList.contains('lab-ready'));
  assert.ok(lab.querySelector('[data-static]'));
  FakeWorker.reset(
    fakePython({
      run: () => ({
        events: [
          ['output', XSS_TEXT],
          ['output', '!'],
          ['prompt', 'Nome: '],
          ['input', 'Ana\n'],
          ['stderr', 'cuidado'],
        ],
        result: output('x'),
      }),
    })
  );
  await pg.run(lab);
  assert.equal(lab.querySelector('[data-static]'), null);
  const pre = pg.panel(lab).querySelector('pre.output');
  assert.equal(pre.textContent, `${XSS_TEXT}!Nome: Ana\ncuidado`);
  assert.equal(pre.querySelector('img'), null);
  assert.equal(pre.querySelector('.typed').textContent, 'Ana\n');
  assert.equal(pre.querySelector('.output-stderr').textContent, 'cuidado');
  assert.equal(FakeWorker.current.requests[0].request.code, 'print("Olá")');
  assert.match(
    FakeWorker.current.requests[0].config.pyodide,
    /^https:\/\/rcjrpaulo\.github\.io\/codigo-do-zero\/assets\/pyodide-/
  );
  assert.match(
    FakeWorker.current.requests[0].config.harness,
    /\/codigo-do-zero\/assets\/v-[0-9a-f]+\/py\/harness\.py$/
  );
  assert.equal(lab.querySelector('.button-run').disabled, false);
});

test('example: silent program, explained error with a link and the line marked in the editor', async () => {
  const pg = await open(LESSON);
  const lab = pg.labs[1];
  FakeWorker.reset(fakePython({ run: () => ({}) }));
  await pg.run(lab);
  assert.match(pg.panel(lab).textContent, /não mostrou nada na tela/);
  assert.equal(pg.panel(lab).querySelector('pre.output').hidden, true);

  const error = e => FakeWorker.reset(fakePython({ run: () => ({ result: output('', { error: e }) }) }));
  error({ type: 'NameError', message: "name 'nome' is not defined", line: 2, text: `Traceback ${XSS_TEXT}` });
  FakeWorker.all.push(FakeWorker.current);
  pg.click(lab.querySelector('.button-light')); // Edit
  const area = lab.querySelector('.editor-text');
  Object.defineProperty(area, 'clientHeight', { value: 200 });
  await pg.run(lab);
  const panel = pg.panel(lab);
  assert.equal(panel.querySelector('.output-error').textContent, `Traceback ${XSS_TEXT}`);
  assert.equal(panel.querySelector('.error-line').textContent, 'linha 2');
  assert.equal(
    panel.querySelector('.error-explained a').getAttribute('href'),
    '/codigo-do-zero/erros-do-python/nameerror/'
  );
  assert.equal(lab.querySelector('.editor-mark').hidden, false);
  assert.equal(lab.querySelector('.editor-mark').style.top, '24px');

  error({ type: 'EOFError', message: 'end', line: null, text: '' });
  assert.equal(lab.querySelector('.lab-inputs').hidden, true);
  await pg.run(lab);
  assert.equal(lab.querySelector('.lab-inputs').hidden, false, 'shows the inputs field when an input is missing');
  assert.equal(pg.panel(lab).querySelector('.output-error').textContent, 'EOFError: end');
  assert.equal(
    pg.panel(lab).querySelector('.error-explained a'),
    null,
    'an error without a published page gets no link'
  );

  error({ type: 'AssertionError', message: '', line: null, text: 'x' });
  await pg.run(lab);
  assert.match(
    pg.panel(lab).querySelector('.error-title').textContent,
    /assert\) falhou/,
    'an assert without a message is explained too'
  );
  assert.equal(pg.panel(lab).querySelector('.error-explained ul'), null);
});

test('example with inputs: uses the lines of the field; Edit, type and Restore', async () => {
  const pg = await open(LESSON);
  const lab = pg.labs[2];
  const requests = [];
  FakeWorker.reset(
    fakePython({
      run: p => {
        requests.push(p);
        return { result: output('', { inputs_total: 2 }) };
      },
    })
  );
  assert.equal(lab.querySelector('.lab-inputs').hidden, false);
  await pg.run(lab);
  assert.deepEqual(requests[0].inputs, ['Ana', '20']);
  const [edit, restore] = [...lab.querySelectorAll('.button-light')];
  assert.equal(restore.textContent, 'Restaurar');
  assert.equal(restore.hidden, true);
  pg.click(edit);
  pg.click(edit);
  assert.equal(lab.querySelectorAll('.editor').length, 1, 'tapping twice does not create two editors');
  assert.equal(pg.document.activeElement, lab.querySelector('.editor-text'));
  assert.equal(edit.hidden, true);
  pg.type(lab.querySelector('.editor-text'), 'print(1)');
  lab.querySelector('.inputs-text').value = 'Bia';
  assert.equal(restore.hidden, false);
  await pg.run(lab);
  assert.deepEqual([requests[1].code, requests[1].inputs], ['print(1)', ['Bia']]);
  pg.click(restore);
  assert.match(lab.querySelector('.editor-text').value, /^n = input/);
  assert.equal(lab.querySelector('.inputs-text').value, 'Ana\n20');
  assert.equal(restore.hidden, true);
  assert.equal(pg.panel(lab).hidden, true);
});

test('Stop interrupts the infinite loop and the next Run uses a new worker', async () => {
  const pg = await open(LESSON);
  const [lab, other] = pg.labs;
  pg.click(lab.querySelector('.button-run'));
  assert.match(
    lab.querySelector('.lab-state').textContent,
    /Preparando o Python… Na primeira vez o navegador baixa cerca de 7 MB/
  );
  assert.equal(lab.querySelector('.button-stop').hidden, false);
  FakeWorker.current.say({ type: 'ready' });
  assert.equal(lab.querySelector('.lab-state').textContent, 'Rodando…');
  await pg.run(other);
  assert.match(other.querySelector('.lab-state').textContent, /Outro código está rodando nesta página\. Espere/);
  pg.click(lab.querySelector('.button-stop'));
  await settle();
  assert.match(pg.panel(lab).textContent, /interrompido por você/);
  assert.equal(FakeWorker.all[0].terminated, true);
  assert.equal(lab.querySelector('.button-stop').hidden, true);
  await pg.run(lab);
  assert.equal(FakeWorker.all.length, 2);
  pg.click(lab.querySelector('.button-stop'));
  await settle();
});

test('time limit: 15 s of program become a notice; a failure to load Python is explained too', async t => {
  const pg = await open(LESSON);
  const lab = pg.labs[0];
  t.mock.timers.enable({ apis: ['setTimeout'] });
  pg.click(lab.querySelector('.button-run'));
  FakeWorker.current.say({ type: 'start', id: 1 });
  t.mock.timers.tick(14999);
  assert.equal(FakeWorker.current.terminated, false);
  t.mock.timers.tick(1);
  t.mock.timers.reset();
  await settle();
  assert.equal(FakeWorker.current.terminated, true);
  assert.match(pg.panel(lab).textContent, /passou de 15 segundos/);

  FakeWorker.reset((w, msg) => w.say({ type: 'failure', id: msg.id }));
  await pg.run(lab);
  assert.match(pg.panel(lab).textContent, /Não foi possível carregar o Python/);
});

test('too much output: the screen stops growing and the notice shows up', async () => {
  const pg = await open(LESSON);
  const lab = pg.labs[0];
  FakeWorker.reset(
    fakePython({
      run: () => ({
        events: [
          ['output', 'a'.repeat(59000)],
          ['output', 'b'.repeat(5000)],
          ['output', 'c'],
        ],
        result: output('', { output_truncated: true }),
      }),
    })
  );
  await pg.run(lab);
  assert.equal(pg.panel(lab).querySelector('pre.output').textContent.length, 59000);
  assert.match(pg.panel(lab).textContent, /mostrou texto demais/);
});

test('code larger than the limit does not even reach Python', async () => {
  const pg = await open(FREE);
  const lab = pg.labs[0];
  pg.type(lab.querySelector('.editor-text'), 'x'.repeat(20001));
  await pg.run(lab);
  assert.match(lab.querySelector('.lab-state').textContent, /grande demais/);
  assert.equal(FakeWorker.all.length, 0);
});

test('free interpreter: keeps the draft, comes back with it and Start over erases it', async () => {
  const pg = await open(FREE);
  const lab = pg.labs[0];
  const original = lab.querySelector('.editor-text').value;
  assert.equal(lab.querySelector('.inputs-text').value, 'Ana');
  pg.type(lab.querySelector('.editor-text'), 'print("meu")');
  assert.equal(pg.window.localStorage.getItem('cdz:draft:free.editor'), 'print("meu")');
  const back = await open(FREE, { saved: { 'cdz:draft:free.editor': 'nome = input()' } });
  const lab2 = back.labs[0];
  assert.equal(lab2.querySelector('.editor-text').value, 'nome = input()');
  const startOver = lab2.querySelector('.button-light');
  assert.equal(startOver.hidden, false);
  back.click(startOver);
  assert.equal(lab2.querySelector('.editor-text').value, original);
  assert.equal(back.window.localStorage.length, 0);
  back.type(lab2.querySelector('.editor-text'), 'a');
  back.type(lab2.querySelector('.editor-text'), original);
  assert.equal(back.window.localStorage.length, 0, 'going back to the original code erases the draft');
});

test('exercise: failing shows details of the first test and unlocks the solution; solving saves and leads to the next one', async () => {
  const pg = await open(LESSON);
  const section = pg.$('[data-exercise="erros-sao-normais.dobro"]');
  const lab = section.querySelector('[data-lab]');
  const solution = section.querySelector('details.solution');
  const [hint1, hint2] = section.querySelectorAll('details.hint');
  assert.equal(section.querySelector('.code-label').textContent, 'Seu código');
  assert.ok(solution.classList.contains('locked'));
  assert.equal(hint2.hidden, true);

  solution.open = true;
  await settle(5);
  assert.equal(solution.open, false);
  FakeWorker.reset(fakePython({ testCase: p => output(p.inputs[0] === '4' ? '' : '9\n') }));
  assert.match(section.querySelector('.solution-notice').textContent, /Tente pelo menos uma vez/);

  await pg.verify(lab);
  assert.match(lab.querySelector('.test-case-summary').textContent, /passou em 0 de 2 testes/);
  assert.equal(pg.document.activeElement, lab.querySelector('.test-case-summary'));
  const items = [...lab.querySelectorAll('.test-case-list > li')];
  assert.match(items[0].textContent, /Não passou Quatro.*Entradas usadas4Esperado8Seu programa mostrou\(nada\)/s);
  assert.deepEqual(
    items.map(i => i.querySelector('details').open),
    [true, false]
  );
  assert.match(lab.querySelector('.lab-result').textContent, /Abra a Dica 1/);
  assert.equal(solution.classList.contains('locked'), false);
  assert.deepEqual(pg.saved('cdz:progress').exercises['erros-sao-normais.dobro'], { ok: false, tries: 1, date: null });

  hint1.open = true;
  await settle(5);
  assert.equal(hint2.hidden, false);
  solution.open = true;
  await settle(5);
  assert.equal(solution.open, true);
  await pg.verify(lab);
  assert.ok(
    !/Abra a Dica 1/.test(lab.querySelector('.lab-result').textContent),
    'does not tell the student to open a hint that is already open'
  );

  FakeWorker.respond = fakePython({ testCase: p => output(`${Number(p.inputs[0]) * 2}\n`) });
  await pg.verify(lab);
  assert.match(lab.querySelector('.summary-ok').textContent, /passou nos 2 testes/);
  assert.equal(section.querySelectorAll('.badge-solved').length, 1);
  assert.equal(lab.querySelector('.next-step a').getAttribute('href'), '#exercicio-funcao');
  assert.equal(pg.saved('cdz:progress').exercises['erros-sao-normais.dobro'].ok, true);
  await pg.verify(lab);
  assert.equal(section.querySelectorAll('.badge-solved').length, 1, 'the badge is not repeated');
});

test('function exercise: error in the call, wrong return value and, when solved, a link to the quiz', async () => {
  const pg = await open(LESSON);
  const section = pg.$('[data-exercise="erros-sao-normais.funcao"]');
  const lab = section.querySelector('[data-lab]');
  const respond = r => {
    FakeWorker.respond = fakePython({ testCase: () => r });
  };
  const area = lab.querySelector('.editor-text');
  Object.defineProperty(area, 'clientHeight', { value: 200 });

  respond(
    output('', {
      error: { type: 'NameError', message: "name 'dobro' is not defined", line: 1, text: '', phase: 'call' },
    })
  );
  await pg.verify(lab);
  assert.match(lab.querySelector('.test-case-message').textContent, /procurou por "dobro"/);
  assert.match(lab.querySelector('.test-case-summary').textContent, /passou em 0 de 1 teste\./);
  assert.equal(lab.querySelector('.editor-mark').hidden, true);

  respond(output('', { error: { type: 'NameError', message: 'x', line: 1, text: 'cru', phase: 'program' } }));
  await pg.verify(lab);
  assert.equal(lab.querySelector('.editor-mark').hidden, false);
  assert.equal(lab.querySelector('.test-case-detail .output-error').textContent, 'cru');

  respond(output('', { call: { equal: false, returned: 'None', expected: '4' } }));
  await pg.verify(lab);
  assert.match(lab.querySelector('.test-case-detail').textContent, /Esperado4Seu programa mostrouNone/);

  respond(output('', { call: { equal: true, returned: '4', expected: '4' } }));
  await pg.verify(lab);
  assert.match(lab.querySelector('.summary-ok').textContent, /passou no teste\./);
  assert.equal(lab.querySelector('.next-step a').getAttribute('href'), '#quiz-titulo');
});

test('exercise with a file: Run already delivers the file of the test; the last one leads to the solution', async () => {
  const pg = await open(SECOND, {
    saved: {
      'cdz:progress': JSON.stringify({
        v: 2,
        exercises: { 'segunda-aula.ultimo': { ok: true, tries: 1, date: null } },
      }),
    },
  });
  const file = pg.$('[data-exercise="segunda-aula.arquivo"] [data-lab]');
  assert.match(file.querySelector('.lab-files').textContent, /já tem o arquivo notas\.txt/);
  const requests = [];
  FakeWorker.respond = fakePython({
    run: p => {
      requests.push(p);
      return {};
    },
    testCase: () => output('8\n'),
  });
  await pg.run(file);
  assert.deepEqual(requests[0].files, { 'notas.txt': '7' });

  const section = pg.$('[data-exercise="segunda-aula.ultimo"]');
  assert.ok(section.classList.contains('solved'), 'an exercise already solved opens marked');
  assert.equal(section.querySelector('.solution').classList.contains('locked'), false);
  const lab = section.querySelector('[data-lab]');
  await pg.verify(lab);
  const link = lab.querySelector('.next-step a');
  assert.equal(link.textContent, 'Ver a solução comentada');
  pg.click(link);
  assert.equal(section.querySelector('.solution').open, true);
});

test('extra exercise: the solution is open from the start', async () => {
  const pg = await open(EXTRA);
  const solution = pg.$('details.solution');
  assert.equal(solution.classList.contains('locked'), false);
  solution.open = true;
  await settle(5);
  assert.equal(solution.open, true);
});

test('interrupted grading, a timeout or no Python does not count as an undue attempt', async t => {
  const pg = await open(LESSON);
  const lab = pg.$('[data-exercise="erros-sao-normais.dobro"] [data-lab]');
  pg.click(lab.querySelector('.button-verify'));
  assert.match(lab.querySelector('.lab-state').textContent, /Preparando o Python/);
  pg.click(lab.querySelector('.button-stop'));
  await settle();
  const items = [...lab.querySelectorAll('.test-case-list > li')].map(i => i.textContent);
  assert.match(items[0], /Você interrompeu a correção/);
  assert.match(items[1], /^Não rodou Zero$/);
  assert.equal(pg.saved('cdz:progress'), null, 'stopping does not count as an attempt');

  FakeWorker.respond = (w, msg) => w.say({ type: 'failure', id: msg.id, message: 'no network' });
  await pg.verify(lab);
  assert.match(lab.querySelector('.lab-result').textContent, /Não foi possível carregar o Python/);
  assert.equal(pg.saved('cdz:progress'), null);

  FakeWorker.reset();
  t.mock.timers.enable({ apis: ['setTimeout'] });
  pg.click(lab.querySelector('.button-verify'));
  const w = FakeWorker.current;
  w.say({ type: 'start', id: w.requests[0].id });
  w.say({ type: 'testCase', id: w.requests[0].id, index: 0, result: output('8') });
  w.say({ type: 'start', id: w.requests[0].id });
  t.mock.timers.tick(8000);
  t.mock.timers.reset();
  await settle();
  assert.match(lab.querySelector('.test-case-summary').textContent, /passou em 1 de 2/);
  assert.match(lab.querySelector('.test-case-list').textContent, /demorou demais/);
});

test('verifying while other code is running warns and does not grade', async () => {
  const pg = await open(LESSON);
  const runner = await pg.importModule('runner.js');
  const lab = pg.$('[data-exercise="erros-sao-normais.dobro"] [data-lab]');
  pg.click(pg.labs[0].querySelector('.button-run'));
  await pg.verify(lab);
  assert.match(lab.querySelector('.lab-state').textContent, /Outro código está rodando/);
  assert.deepEqual(await runner.run({ code: '' }), { busy: true });
  assert.deepEqual(await runner.runTestCases([{ code: '' }]), []);
  runner.stop();
  runner.stop();
  assert.equal(runner.busy(), false);
});

test('corrupted exercise data or a workbench without code does not take the others down', async t => {
  const errors = t.mock.method(console, 'error', () => {});
  const block = json =>
    `<section data-exercise="a.b"><div data-lab="exercise"><pre class="code">x</pre></div>${json === null ? '' : `<script type="application/json" class="exercise-data">${json}</script>`}</section>`;
  const pg =
    await open(`<html data-base=""><body>${[null, '{bad', 'null', '{"id":1}', '{"id":"a.b","testCases":{}}', '{"id":"a.b","testCases":[]}'].map(block).join('')}
    <div data-lab="exercise" id="no-section"></div><div data-lab="example" id="no-pre"></div><div data-lab="free" id="free-no-pre"></div><div data-lab="other"></div>
    <section data-exercise="a.c" id="broken"><div data-lab="exercise"></div><script class="exercise-data" type="application/json">{"id":"a.c","testCases":[{"name":"T"}]}</script></section>
    <section data-exercise="a.d" id="right"><div data-lab="exercise"><pre class="code">x</pre><p data-static>ready</p></div><script class="exercise-data" type="application/json">{"id":"a.d","testCases":[{"name":"T","output":"8","files":{"a.txt":"1","b.txt":"2"}}]}</script></section></body></html>`);
  assert.deepEqual(
    pg.$$('.button-verify').map(b => b.closest('section').id),
    ['broken', 'right'],
    'invalid data does not become a workbench'
  );
  assert.equal(errors.mock.callCount(), 1);
  const lab = pg.$('#right .lab-ready');
  assert.match(lab.querySelector('.lab-files').textContent, /já tem os arquivos a\.txt, b\.txt/);
  FakeWorker.respond = fakePython({ testCase: () => output('8') });
  await pg.verify(lab);
  assert.equal(
    pg.$('#right .badge-solved').textContent,
    'Resolvido',
    'without a header, the badge goes into the section itself'
  );
  pg.click(lab.querySelector('.next-step a'));
  FakeWorker.respond = fakePython({ testCase: () => output('9') });
  await pg.verify(lab);
  assert.match(lab.querySelector('.summary-failed').textContent, /0 de 1 teste/);
  assert.equal(lab.querySelector('[data-static]'), null, 'the static output leaves when grading starts');
  pg.type(lab.querySelector('.editor-text'), 'y');
  pg.click(lab.querySelector('.button-light'));
  assert.deepEqual([lab.querySelector('.editor-text').value, lab.querySelector('.inputs-text').value], ['', '']);
});

test('exercise that must not show anything: the detail says "(nada)" in the expected output', async () => {
  const pg = await open(
    '<html><body><section data-exercise="a.b"><div data-lab="exercise"><pre class="code"></pre></div><script class="exercise-data" type="application/json">{"id":"a.b","starter":"print(1)","testCases":[{"name":"T","output":""}]}</script></section></body></html>'
  );
  FakeWorker.respond = fakePython({ testCase: () => output('1') });
  await pg.verify(pg.labs[0]);
  assert.match(pg.$('.test-case-detail').textContent, /Esperado\(nada\)Seu programa mostrou1/);
});

// ---------- editor ----------
async function openEditor(opts) {
  const pg = openPage('<html><body></body></html>');
  const { createEditor } = await pg.importModule('editor.js');
  const ed = createEditor(opts);
  pg.document.body.append(ed.el);
  const place = (a, b = a) => ed.area.setSelectionRange(a, b);
  return { pg, ed, place };
}

test('editor: Tab indents up to the next multiple of 4, the whole block, and Shift+Tab undoes it', async () => {
  const changes = [];
  const { pg, ed, place } = await openEditor({ code: 'ab', onChange: v => changes.push(v) });
  place(2);
  assert.equal(pg.key(ed.area, 'Tab').defaultPrevented, true);
  assert.equal(ed.value, 'ab  ');
  assert.deepEqual(changes, ['ab  ']);
  ed.value = 'a\nb\nc';
  place(0, 3);
  pg.key(ed.area, 'Tab');
  assert.equal(ed.value, '    a\n    b\nc');
  assert.deepEqual([ed.area.selectionStart, ed.area.selectionEnd], [0, 11]);
  pg.key(ed.area, 'Tab', { shiftKey: true });
  assert.equal(ed.value, 'a\nb\nc');
  ed.value = 'x\n\ty';
  place(4);
  pg.key(ed.area, 'Tab', { shiftKey: true });
  assert.equal(ed.value, 'x\ny');
  assert.equal(ed.el.querySelector('.editor-lines').textContent, '1\n2\n');
});

test('editor: Tab at the start of the text, with an empty first line, indents four spaces', async () => {
  const { pg, ed, place } = await openEditor({ code: '\nx' });
  place(0);
  pg.key(ed.area, 'Tab');
  assert.equal(ed.value, '    \nx');
});

test('editor: Enter keeps the indentation and goes deeper after a colon; Backspace erases one level', async () => {
  const { pg, ed, place } = await openEditor({});
  assert.equal(ed.value, '');
  ed.value = '    if x:  # note';
  place(ed.value.length);
  pg.key(ed.area, 'Enter');
  assert.equal(ed.value, '    if x:  # note\n        ');
  assert.equal(pg.key(ed.area, 'Backspace').defaultPrevented, true);
  assert.equal(ed.value, '    if x:  # note\n    ');
  ed.value = 'x = 1';
  place(5);
  pg.key(ed.area, 'Enter');
  assert.equal(ed.value, 'x = 1\n');
  for (const [text, position] of [
    ['     ', 5],
    ['abc', 3],
    ['a\n', 2],
  ]) {
    ed.value = text;
    place(position);
    assert.equal(pg.key(ed.area, 'Backspace').defaultPrevented, false, JSON.stringify(text));
  }
  place(0, 1);
  assert.equal(pg.key(ed.area, 'Backspace').defaultPrevented, false);
  assert.equal(pg.key(ed.area, 'Enter', { shiftKey: true }).defaultPrevented, false);
  ed.value = null;
  assert.equal(ed.value, '');
});

test('editor: Esc and then Tab let the focus leave; accent composition is not interrupted', async () => {
  const { pg, ed } = await openEditor({ code: 'a' });
  pg.key(ed.area, 'Escape');
  assert.equal(pg.key(ed.area, 'Tab').defaultPrevented, false);
  assert.equal(pg.key(ed.area, 'Tab').defaultPrevented, true);
  assert.equal(pg.key(ed.area, 'Tab', { ctrlKey: true }).defaultPrevented, false);
  assert.equal(pg.key(ed.area, 'Enter', { isComposing: true }).defaultPrevented, false);
});

test('editor: uses execCommand when it exists, to keep Ctrl+Z', async () => {
  const { pg, ed, place } = await openEditor({ code: '        ' });
  const commands = [];
  pg.document.execCommand = (...a) => {
    commands.push(a);
    return true;
  };
  place(8);
  pg.key(ed.area, 'Backspace');
  place(0);
  pg.key(ed.area, 'Tab');
  assert.deepEqual(commands, [['delete'], ['insertText', false, '    ']]);
  commands.length = 0;
  ed.value = '    ';
  place(0);
  pg.key(ed.area, 'Tab', { shiftKey: true });
  assert.deepEqual(commands, [['delete']]);
  ed.value = '';
  place(0);
  pg.key(ed.area, 'Tab', { shiftKey: true });
  assert.equal(commands.length, 1, 'an empty line erases nothing');
});

test('editor: the line mark disappears when typing, scrolling and when the line is out of view', async () => {
  const { pg, ed } = await openEditor({ code: 'a\nb\nc', minLines: 5, label: 'My editor' });
  const mark = ed.el.querySelector('.editor-mark');
  assert.equal(ed.area.rows, 5);
  assert.equal(ed.area.getAttribute('aria-label'), 'My editor');
  Object.defineProperty(ed.area, 'clientHeight', { value: 60 });
  ed.area.style.lineHeight = '20px';
  ed.area.style.paddingTop = '10px';
  ed.markLine(2);
  assert.deepEqual([mark.hidden, mark.style.top, mark.style.height], [false, '30px', '20px']);
  ed.area.dispatchEvent(new pg.window.Event('scroll'));
  assert.equal(mark.hidden, true);
  ed.markLine(1);
  pg.type(ed.area, 'z');
  assert.equal(mark.hidden, true);
  for (const outside of [40, 0, 1.5, null]) {
    ed.markLine(1);
    ed.markLine(outside);
    assert.equal(mark.hidden, true, String(outside));
  }
});

// ---------- executor ----------
test('runner: ignores strange messages or messages from an old run and passes the events on as text', async () => {
  const pg = openPage('<html><body></body></html>');
  const ex = await pg.importModule('runner.js');
  const states = [];
  const unsubscribe = ex.onStateChange(e => states.push(e));
  const events = [];
  const promise = ex.run({ code: 'x' }, { onEvent: (t, s) => events.push([t, s]) });
  const w = FakeWorker.current;
  assert.match(w.url, /\/src\/js\/py-worker\.js$/);
  assert.deepEqual(w.opts, { type: 'module' });
  assert.equal(w.requests[0].config.pyodide, 'https://rcjrpaulo.github.io/');
  w.say(null);
  w.say('text');
  w.say({ type: 'end', id: 999, result: 'old' });
  w.say({ type: 'unknown', id: 1 });
  w.say({ type: 'events', id: 1, events: 'not a list' });
  w.say({ type: 'events', id: 1, events: [['output', 42]] });
  w.say({ type: 'end', id: 1, result: { output: '42' } });
  assert.deepEqual(await promise, { output: '42' });
  assert.deepEqual(events, [['output', '42']]);
  w.say({ type: 'end', id: 1, result: 'after the end' });
  assert.deepEqual(states, ['loading', 'idle']);
  unsubscribe();
  const seen = [];
  const testCases = ex.runTestCases([{}, {}], { onTestCase: (i, r) => seen.push([i, r]) });
  w.say({ type: 'testCase', id: 2, index: 0, result: { a: 1 } });
  w.onerror();
  const failure = { failure: true, message: 'O Python não pôde ser carregado.' };
  assert.deepEqual(await testCases, [{ a: 1 }, failure]);
  assert.deepEqual(seen, [[0, { a: 1 }]]);
  assert.equal(states.length, 2, 'a removed listener is not called anymore');
  w.onerror();
  const otherRun = ex.run({});
  FakeWorker.current.onerror();
  assert.deepEqual(await otherRun, failure);
});

test('runner: a browser without module Web Workers returns a failure instead of freezing', async () => {
  const pg = openPage('<html><body></body></html>', {
    Worker: class {
      constructor() {
        throw new Error('not supported');
      }
    },
  });
  const ex = await pg.importModule('runner.js');
  assert.equal((await ex.run({})).failure, true);
  const r = await ex.runTestCases([{}, {}]);
  assert.equal(r[0].failure, true);
  assert.deepEqual(r[1], { notRun: true });
  assert.equal(ex.busy(), false);
});
