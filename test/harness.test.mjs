// Coverage of the Python harness. c8 only measures JavaScript, so here Pyodide itself counts the lines
// of src/py/harness.py that run while it goes through the cases below (test/support/measure_harness.py).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadPyodide } from 'pyodide';

const LIMIT = 99;
const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const call = (code, expression, expected) => ({ code, call: expression, expected });
const isEqual = r => r.call.equal;

/** [request, check of the result] */
const CASES = {
  'print, input e aviso': [
    {
      code: 'import sys\nn = input("Nome: ")\nprint("Oi", n)\nprint("x", file=sys.stderr)\nsys.stdout.flush()\nprint(sys.stdout.writable())',
      inputs: ['Ana'],
    },
    r => {
      assert.equal(r.output, 'Oi Ana\nTrue\n');
      assert.deepEqual(
        r.events.map(e => e[0]),
        ['prompt', 'input', 'output', 'stderr', 'output']
      );
      assert.equal(r.inputs_used, 1);
    },
  ],
  'live events': [{ code: 'print("vivo")', live: true }, r => assert.deepEqual([r.output, r.events], ['vivo\n', []])],
  'input without a line': [{ code: 'input()' }, r => assert.equal(r.error.type, 'EOFError')],
  'write only accepts text': [
    { code: 'import sys\nsys.stdout.write(1)' },
    r => assert.deepEqual([r.error.type, r.error.line], ['TypeError', 2]),
  ],
  'exit() is not an error': [{ code: 'print(1)\nexit()' }, r => assert.deepEqual([r.output, r.error], ['1\n', null])],
  'endless output': [
    { code: 'while True:\n    try:\n        print("x" * 5000)\n    except Exception:\n        pass' },
    r => assert.equal(r.output_truncated, true),
  ],
  'syntax error': [
    { code: 'x = 1\nprint("oi"' },
    r => assert.deepEqual([r.error.type, r.error.line, r.error.phase], ['SyntaxError', 2, 'program']),
  ],
  'syntax error in another text': [
    { code: 'x = 1\nint(eval("1 +"))' },
    r => assert.deepEqual([r.error.type, r.error.line], ['SyntaxError', 2]),
  ],
  'an error inside a function points to the deepest line': [
    { code: 'def f():\n    return 1 / 0\nf()' },
    r => {
      assert.equal(r.error.line, 2);
      assert.match(r.error.text, /Traceback[\s\S]*line 3[\s\S]*line 2/);
    },
  ],
  'student exception with a faulty __str__': [
    { code: 'class E(Exception):\n    def __str__(self):\n        return 42\nraise E()' },
    r => assert.deepEqual([r.error.type, r.error.message, r.error.line], ['E', '', 4]),
  ],
  'exception that the traceback cannot describe': [
    { code: 'class E(ExceptionGroup):\n    exceptions = 5\nraise E("grupo", [ValueError()])' },
    r => {
      assert.match(r.error.text, /^E: grupo/);
      assert.equal(r.error.line, 3);
    },
  ],
  'files and seed': [
    {
      code: 'import random\nopen("b.txt", "w").write(open("a.txt").read() * 2)\nprint(random.random())',
      files: { '../a.txt': 'oi' },
      expectedFiles: ['b.txt', 'nada.txt'],
      seed: 1,
    },
    r => {
      assert.deepEqual(r.files, { 'b.txt': 'oioi', 'nada.txt': null });
      assert.equal(r.output, '0.13436424411240122\n');
    },
  ],
  'equal return value': [
    call('def f():\n    return [1, (2.0, "a"), {"k": None}]', 'f()', '[1, (2, "a"), {"k": None}]'),
    r => assert.equal(isEqual(r), true),
  ],
  'different integers': [call('', '1', '2'), r => assert.equal(isEqual(r), false)],
  'True is not 1': [call('', '1', 'True'), r => assert.equal(isEqual(r), false)],
  'dictionary with an extra key': [call('', '{"a": 1, "b": 2}', '{"a": 1}'), r => assert.equal(isEqual(r), false)],
  'a long return value is shortened': [
    call('', '"x" * 9999', '"y"'),
    r => {
      assert.equal(r.call.returned.length, 2001);
      assert.ok(r.call.returned.endsWith('…'));
    },
  ],
  'return value without repr': [
    call('class A:\n    def __repr__(self):\n        raise ValueError', 'A()', '1'),
    r => assert.equal(r.call.returned, '<valor sem representação>'),
  ],
  'exit() in the call': [
    call('def f():\n    exit()', 'f()', '1'),
    r => assert.deepEqual(r.call, { returned: '', expected: '1', equal: false }),
  ],
  'endless output in the call': [
    call('def f():\n    while True:\n        print("x" * 5000)', 'f()', '1'),
    r => assert.equal(r.output_truncated, true),
  ],
  'error in the call': [
    call('', 'nada()', '1'),
    r => assert.deepEqual([r.error.type, r.error.phase], ['NameError', 'call']),
  ],
};

test(`harness: each case returns the right result and at least ${LIMIT}% of the lines run`, async t => {
  const py = await loadPyodide();
  py.globals.set('source', read('../src/py/harness.py'));
  py.globals.set('requests', JSON.stringify(Object.values(CASES).map(([request]) => request)));
  py.runPython(read('./support/measure_harness.py'));
  const { total, missing, results, events } = JSON.parse(py.globals.get('report'));
  for (const [i, [name, [, validate]]] of Object.entries(CASES).entries())
    await t.test(name, () => validate(results[i]));
  assert.deepEqual(events, [
    ['output', 'vivo'],
    ['output', '\n'],
  ]);
  const pct = ((total - missing.length) / total) * 100;
  t.diagnostic(`src/py/harness.py: ${pct.toFixed(2)}% of the ${total} lines; missing: ${missing.join(', ') || 'none'}`);
  assert.ok(total > 100, `too many lines were left out of the count: ${total}`);
  assert.ok(pct >= LIMIT, `harness coverage at ${pct.toFixed(2)}%; untested lines: ${missing.join(', ')}`);
});
