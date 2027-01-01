// Runs the real harness, in the same Pyodide that goes to the site.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { createPython } from '../scripts/lib/python.mjs';
import { buildRequest, gradeTestCase } from '../src/js/core/grading.js';
import { explainError } from '../src/js/core/python-errors.js';

const py = createPython();
after(() => py.close());
const run = (code, extra = {}, timeoutMs = 20000) => py.execute({ code, ...extra }, { timeoutMs });

test('print becomes output; input reads from the inputs field and the prompt does not enter the compared output', async () => {
  const r = await run('nome = input("Seu nome: ")\nprint("Oi,", nome)', { inputs: ['Ana'] });
  assert.equal(r.error, null);
  assert.equal(r.output, 'Oi, Ana\n');
  assert.deepEqual(r.events, [
    ['prompt', 'Seu nome: '],
    ['input', 'Ana\n'],
    ['output', 'Oi, Ana\n'],
  ]);
});

test('input without an available line raises EOFError explained in Portuguese', async () => {
  const r = await run('a = input()\nb = input()', { inputs: ['1'] });
  assert.equal(r.error.type, 'EOFError');
  assert.match(r.error.message, /Entradas/);
  assert.equal(r.error.line, 2);
});

test('errors bring type, line and a traceback with only the student code', async () => {
  const name = await run('x = 1\nprint(y)');
  assert.equal(name.error.type, 'NameError');
  assert.equal(name.error.line, 2);
  assert.ok(name.error.text.includes('programa.py'));
  assert.ok(!/harness|_pyodide|<exec>/.test(name.error.text), name.error.text);
  const syntax = await run('print("oi"');
  assert.equal(syntax.error.type, 'SyntaxError');
  const indent = await run('if True:\nprint(1)');
  assert.equal(indent.error.type, 'IndentationError');
  const zero = await run('print("antes")\nprint(1 / 0)');
  assert.equal(zero.error.type, 'ZeroDivisionError');
  assert.equal(zero.output, 'antes\n');
});

test('a test by call compares value and type', async () => {
  const code = 'def dobro(n):\n    return n * 2\n';
  const right = await run(code, { call: 'dobro(4)', expected: '8' });
  assert.equal(right.call.equal, true);
  const wrong = await run('def dobro(n):\n    print(n * 2)\n', { call: 'dobro(4)', expected: '8' });
  assert.equal(wrong.call.equal, false);
  assert.equal(wrong.call.returned, 'None');
  const text = await run('def dobro(n):\n    return str(n * 2)\n', { call: 'dobro(4)', expected: '8' });
  assert.equal(text.call.equal, false);
  const real = await run('def media(a, b):\n    return (a + b) / 2\n', {
    call: 'media(0.1, 0.2)',
    expected: '0.15',
  });
  assert.equal(real.call.equal, true);
  const missing = await run('x = 1', { call: 'dobro(4)', expected: '8' });
  assert.equal(missing.error.type, 'NameError');
  assert.equal(missing.error.phase, 'call');
});

test('an infinite loop is interrupted by the time limit and Python works again', async () => {
  const r = await run('while True:\n    pass', {}, 1500);
  assert.deepEqual(r, { timedOut: true });
  const afterwards = await run('print(2 + 2)');
  assert.equal(afterwards.output, '4\n');
});

test('huge output is truncated instead of freezing', async () => {
  const r = await run('while True:\n    print("x" * 1000)');
  assert.equal(r.output_truncated, true);
  assert.ok(r.output.length <= 70000);
});

test('a run does not leak variables or files into the next one', async () => {
  await run('segredo = 123\nopen("a.txt", "w").write("oi")');
  const r = await run('import os\nprint("segredo" in dir(), os.path.exists("a.txt"))');
  assert.equal(r.output, 'False False\n');
});

test('test files: the program reads what the test provides and the test reads what the program writes', async () => {
  const r = await run(
    'with open("nomes.txt") as f:\n    linhas = f.read().split()\nwith open("total.txt", "w") as f:\n    f.write(str(len(linhas)))',
    { files: { 'nomes.txt': 'Ana\nBia\nCaio\n' }, expectedFiles: ['total.txt', 'nao-existe.txt'] }
  );
  assert.equal(r.error, null);
  assert.equal(r.files['total.txt'], '3');
  assert.equal(r.files['nao-existe.txt'], null);
});

test('a fixed seed makes random predictable', async () => {
  const a = await run('import random\nprint(random.randint(1, 100))', { seed: 42 });
  const b = await run('import random\nprint(random.randint(1, 100))', { seed: 42 });
  assert.equal(a.output, b.output);
});

test('text that looks like HTML printed by the program comes back as plain text, unchanged', async () => {
  const r = await run('texto = "<img src=x onerror=alert(1)>"\nprint(texto)');
  assert.equal(r.output, '<img src=x onerror=alert(1)>\n');
});

test('complete grading flow: a right solution passes, a wrong solution fails', async () => {
  const testCase = { input: ['7'], output: 'Ímpar\n' };
  const correct = 'n = int(input("Número: "))\nprint("Par" if n % 2 == 0 else "Ímpar")';
  const wrong = 'n = int(input("Número: "))\nprint("Par")';
  assert.equal(
    gradeTestCase(testCase, await py.execute(buildRequest(correct, testCase), { timeoutMs: 20000 })).passed,
    true
  );
  const v = gradeTestCase(testCase, await py.execute(buildRequest(wrong, testCase), { timeoutMs: 20000 }));
  assert.equal(v.passed, false);
  assert.equal(v.actual, 'Par');
});

test('real errors of this Python version get the right explanation', async () => {
  const cases = [
    ['print("a"', 'Faltou fechar um ('],
    ['x = 1)', 'Sobrou um )'],
    ['x = (1]', 'Abriu com um símbolo e fechou com outro'],
    ['print("oi)', 'Texto sem aspas no final'],
    ['print "oi"', 'O print precisa de parênteses'],
    ['if True\n    pass', 'Faltou o dois-pontos (:)'],
    ['x = 1\nif x = 1:\n    pass', 'Para comparar, use =='],
    ['x = [1 2]', 'Parece que faltou uma vírgula (ou aspas)'],
    ['print(“oi”)', 'Caractere estranho no código: “'],
    ['2nota = 1', 'Número escrito de um jeito que o Python não entende'],
    ['1 = x', 'O lado esquerdo do = precisa ser um nome'],
    ['f"{}"', 'Problema dentro de uma f-string'],
    ['return 1', 'return fora do lugar'],
    ['break', 'break fora do lugar'],
    ['try:\n    x = 1\nx = 2', 'Todo try precisa de um except'],
    ['x = = 1', 'O Python não entendeu essa linha'],
    ['if True:\nx = 1', 'Faltou o recuo (indentação)'],
    ['x = 1\n  y = 2', 'Recuo sobrando'],
    ['if True:\n    x = 1\n  y = 2', 'Recuo desalinhado'],
    ['if True:\n        x = 1\n\ty = 2', 'Mistura de Tab com espaços'],
    ['nome = 1\nprint(nme)', 'O Python não conhece o nome "nme"'],
    ['x = 1\ndef f():\n    x += 1\nf()', 'Variável usada antes de receber um valor dentro da função'],
    ['"a" + 1', 'Não dá para juntar texto com número usando +'],
    ['1 + "a"', 'A operação + não funciona entre esses dois tipos'],
    ['"a" < 1', 'Não dá para comparar com < valores de tipos diferentes'],
    ['x = 5\nx()', 'Você colocou parênteses em algo que não é função'],
    ['for i in 5:\n    pass', 'Esse valor não pode ser percorrido'],
    ['x = 5\nx[0]', 'Esse valor não aceita colchetes'],
    ['[1]["a"]', 'A posição precisa ser um número inteiro'],
    ['def f(a):\n    pass\nf()', 'Faltou passar valor para a função'],
    ['def f(a):\n    pass\nf(1, 2)', 'Valores demais na chamada da função'],
    ['len(5)', 'len() não funciona com esse valor'],
    ['"a" * 1.5', 'Multiplicação entre texto e número quebrado (ou entre dois textos)'],
    ['"-".join([1])', 'Aqui era esperado um texto'],
    ['raise TypeError', 'Tipo de valor errado para essa operação'],
    ['int("")', 'Esse texto não é um número inteiro'],
    ['float("a")', 'Esse texto não é um número'],
    ['a, b = [1]', 'Faltaram valores para preencher as variáveis'],
    ['a, b = 1, 2, 3', 'Sobraram valores'],
    ['[1].index(2)', 'O item procurado não existe'],
    ['raise ValueError', 'Valor inválido para essa operação'],
    ['[].pop()', 'Essa posição não existe'],
    ['{}["a"]', 'Essa chave não existe no dicionário'],
    ['1 / 0', 'Divisão por zero'],
    ['x = [2, 1].sort()\nx.append(1)', 'Você tentou usar algo que é None (nada)'],
    ['"a".uper()', '"uper" não existe para esse tipo de valor'],
    ['import pandas_x', 'O módulo "pandas_x" não está disponível'],
    ['open("nada.txt")', 'Arquivo não encontrado'],
    ['def f():\n    f()\nf()', 'A função chamou a si mesma vezes demais'],
    ['input()', 'O programa pediu uma entrada que não existe'],
    ['assert 1 == 2', 'Uma verificação (assert) falhou'],
    ['10.0 ** 1000', 'Número grande demais'],
    ['raise MemoryError', 'Faltou memória'],
  ];
  const wrongOnes = [];
  for (const [code, title] of cases) {
    const { error } = await run(code);
    const actual = error ? explainError(error) : { title: '(did not raise an error)', hints: [] };
    if (actual.title !== title)
      wrongOnes.push(
        `${JSON.stringify(code)} [${error?.type}: ${error?.message}] -> ${actual.title} (expected: ${title})`
      );
  }
  assert.deepEqual(wrongOnes, []);
});

test('hints use the suggestion of Python itself and recognize an empty input', async () => {
  const hints = async code => explainError((await run(code)).error).hints.join(' ');
  assert.match(await hints('nome = 1\nprint(nme)'), /quis escrever "nome"/);
  assert.match(await hints('"a".uper()'), /quis escrever "upper"/);
  assert.ok(!/quis escrever/.test(await hints('(5).xyz')), 'no similar name, no guess');
  assert.match(await hints('int("")'), /O texto estava vazio/);
  assert.match(explainError((await run('class Conta: pass\nConta() + 1')).error).explanation, /do tipo Conta e/);
});

test('a request that the harness does not understand rejects the promise without taking Python down', async () => {
  await assert.rejects(py.execute({ code: 'x', inputs: 5 }), /not iterable/);
  assert.equal((await run('print(1)')).output, '1\n');
});
