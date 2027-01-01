import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeOutput,
  simplify,
  inputLines,
  buildRequest,
  gradeTestCase,
  filesToRun,
  eventsToText,
  CODE_LIMIT,
  INPUTS_LIMIT,
} from '../src/js/core/grading.js';
import { explainError, ERROR_PAGES } from '../src/js/core/python-errors.js';

const ok = (output, extra = {}) => ({ output, events: [], error: null, call: null, files: {}, ...extra });

test('normalizeOutput ignores \\r, spaces at the end of a line and empty lines at the end', () => {
  assert.equal(normalizeOutput('a  \r\nb\t\n\n\n'), 'a\nb');
  assert.equal(normalizeOutput('  recuo fica\n'), '  recuo fica');
  assert.equal(normalizeOutput(null), '');
});

test('inputLines: one input per line, an empty line in the middle counts, limit respected', () => {
  assert.deepEqual(inputLines('Ana\n20\n'), ['Ana', '20']);
  assert.deepEqual(inputLines('a\n\nb'), ['a', '', 'b']);
  assert.deepEqual(inputLines(''), []);
  assert.equal(inputLines('x\n'.repeat(1000)).length, INPUTS_LIMIT);
});

test('buildRequest limits the size of the code and does not pass strange fields on', () => {
  const p = buildRequest('x'.repeat(CODE_LIMIT + 50), {
    input: ['1'],
    seed: 7,
    call: 'f(1)',
    expected: '2',
    junk: '<script>',
  });
  assert.equal(p.code.length, CODE_LIMIT);
  assert.deepEqual(Object.keys(p).sort(), ['call', 'code', 'expected', 'inputs', 'seed']);
});

test('exact output: passes when equal, fails with a useful message when different', () => {
  const testCase = { output: 'Olá, mundo!\n' };
  assert.equal(gradeTestCase(testCase, ok('Olá, mundo!\n')).passed, true);
  assert.equal(gradeTestCase(testCase, ok('Olá, mundo!   \n\n')).passed, true);
  const almost = gradeTestCase(testCase, ok('ola mundo\n'));
  assert.equal(almost.passed, false);
  assert.match(almost.message, /Quase/);
  const empty = gradeTestCase(testCase, ok(''));
  assert.match(empty.message, /print\(\)/);
  const lines = gradeTestCase(testCase, ok('Digite: \nOlá, mundo!\n'));
  assert.match(lines.message, /1 linha\(s\) e a sua tem 2/);
  assert.equal(simplify('Olá,   MUNDO!'), 'ola mundo');
});

test('contains mode: the expected lines must show up, in order', () => {
  const testCase = { output: 'Total: 10\nFim', mode: 'contains' };
  assert.equal(gradeTestCase(testCase, ok('Bem-vindo\nTotal: 10 reais\n...\nFim\n')).passed, true);
  assert.equal(gradeTestCase(testCase, ok('Fim\nTotal: 10\n')).passed, false);
});

test('an error, a timeout and a truncated output fail the test', () => {
  const testCase = { output: 'x' };
  assert.equal(gradeTestCase(testCase, { timedOut: true }).reason, 'timeout');
  assert.equal(gradeTestCase(testCase, ok('x', { output_truncated: true })).reason, 'output-too-big');
  const r = gradeTestCase(
    testCase,
    ok('x', { error: { type: 'NameError', message: "name 'y' is not defined", phase: 'program' } })
  );
  assert.equal(r.passed, false);
  assert.equal(r.reason, 'error');
  assert.equal(gradeTestCase(testCase, null).passed, false);
});

test('function test: compares the return value and explains None', () => {
  const testCase = { call: 'dobro(4)', expected: '8' };
  assert.equal(gradeTestCase(testCase, ok('', { call: { equal: true, returned: '8', expected: '8' } })).passed, true);
  const r = gradeTestCase(testCase, ok('8\n', { call: { equal: false, returned: 'None', expected: '8' } }));
  assert.equal(r.passed, false);
  assert.match(r.message, /return/);
  const withoutFunction = gradeTestCase(
    testCase,
    ok('', { error: { type: 'NameError', message: "name 'dobro' is not defined", phase: 'call' } })
  );
  assert.match(withoutFunction.message, /"dobro"/);
});

test('file test: checks existence and content', () => {
  const testCase = { expectedFiles: { 'notas.txt': 'a\nb\n' } };
  assert.equal(gradeTestCase(testCase, ok('', { files: { 'notas.txt': 'a\nb' } })).passed, true);
  assert.match(gradeTestCase(testCase, ok('', { files: { 'notas.txt': null } })).message, /não existe/);
  assert.equal(gradeTestCase(testCase, ok('', { files: { 'notas.txt': 'a\n' } })).reason, 'file');
});

test('eventsToText joins the conversation of the program as plain text', () => {
  assert.equal(
    eventsToText([
      ['prompt', 'Nome: '],
      ['input', 'Ana\n'],
      ['output', 'Oi, Ana\n'],
    ]),
    'Nome: Ana\nOi, Ana\n'
  );
  assert.equal(eventsToText(null), '');
});

test('explainError translates the most common errors and points to the right page', () => {
  const cases = [
    ['NameError', "name 'idade' is not defined", /idade/],
    ['SyntaxError', "'(' was never closed", /fechar/i],
    ['IndentationError', "expected an indented block after 'if' statement on line 1", /recuo|espaços|indenta/i],
    ['TypeError', 'can only concatenate str (not "int") to str', /texto|str/i],
    ['ValueError', "invalid literal for int() with base 10: 'abc'", /abc|número/i],
    ['ZeroDivisionError', 'division by zero', /zero/i],
    ['IndexError', 'list index out of range', /posiç|índice/i],
    ['KeyError', "'nome'", /chave/i],
    ['EOFError', 'o programa pediu mais uma entrada com input(), mas não há mais linhas em Entradas', /Entradas/],
  ];
  for (const [type, message, expected] of cases) {
    const e = explainError({ type, message, line: 3 });
    assert.ok(e.title && e.explanation && Array.isArray(e.hints), type);
    assert.match(`${e.title} ${e.explanation} ${e.hints.join(' ')}`, expected, type);
    assert.equal(e.line, 3);
    if (ERROR_PAGES[type]) assert.equal(e.page, ERROR_PAGES[type]);
  }
});

test('explainError copes with strange input and does not let __proto__ choose a page', () => {
  assert.equal(explainError(null).type, 'Erro');
  assert.equal(explainError({ type: '__proto__', message: 'x' }).page, null);
  assert.equal(explainError({ type: 'constructor', message: 'x' }).page, null);
  assert.equal(explainError({ type: 'ErroInventado', message: 'x', line: -5 }).line, null);
  assert.ok(explainError({ type: 'X'.repeat(500), message: 'y'.repeat(5000) }).type.length <= 60);
});

test('files of the Run button: the ones of the first test that brings a file, as a copy', () => {
  assert.equal(filesToRun([]), null);
  assert.equal(filesToRun([{ files: {} }, { input: ['1'] }]), null);
  const testCases = [{ files: {} }, { files: { 'a.txt': 'um\n' } }, { files: { 'a.txt': 'dois\n' } }];
  const r = filesToRun(testCases);
  assert.deepEqual(r, { 'a.txt': 'um\n' });
  r['a.txt'] = 'changed';
  assert.equal(testCases[1].files['a.txt'], 'um\n');
});

test('grading messages for rare cases', () => {
  const error = extra => ok('', { error: { type: 'NameError', phase: 'call', ...extra } });
  const testCase = { call: 'f()', expected: '8' };
  assert.match(gradeTestCase(testCase, error({})).message, /não encontrou no seu código o nome pedido/);
  assert.match(gradeTestCase(testCase, error({ type: 'TypeError' })).message, /deu erro quando o teste usou/);
  const withoutReturn = gradeTestCase(testCase, ok('', { call: null }));
  assert.deepEqual([withoutReturn.passed, withoutReturn.expected], [false, '8']);
  assert.match(gradeTestCase({ expectedFiles: { 'a.txt': '1' } }, { output: '', error: null }).message, /não existe/);
  assert.equal(
    gradeTestCase({ output: 'a\n\nb', mode: 'contains' }, ok('a\nb')).passed,
    true,
    'an empty line in the expected output does not count'
  );
  assert.match(gradeTestCase({ output: 'a', mode: 'contains' }, ok('b')).message, /precisa conter/);
  assert.match(gradeTestCase({ output: 'a' }, ok('b')).message, /ficou diferente/);
});

test('buildRequest sends files to Python and copes with missing code and inputs', () => {
  const p = buildRequest(undefined, { files: { 'a.txt': '1' }, expectedFiles: { 'b.txt': '2' } });
  assert.deepEqual(p, { code: '', inputs: [], files: { 'a.txt': '1' }, expectedFiles: ['b.txt'] });
  assert.deepEqual(inputLines(null), []);
  assert.equal(filesToRun(), null);
});
