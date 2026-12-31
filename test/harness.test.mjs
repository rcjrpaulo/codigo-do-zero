// Cobertura do harness em Python. O c8 só mede JavaScript, então aqui o próprio Pyodide conta as linhas
// executadas de src/py/harness.py enquanto roda os casos abaixo (test/apoio/medir_harness.py).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadPyodide } from 'pyodide';

const LIMITE = 99;
const ler = caminho => readFileSync(new URL(caminho, import.meta.url), 'utf8');
const chamada = (codigo, expressao, esperado) => ({ codigo, chamada: expressao, esperado });
const igual = r => r.chamada.iguais;

/** [pedido, conferência do resultado] */
const CASOS = {
  'print, input e aviso': [
    {
      codigo:
        'import sys\nn = input("Nome: ")\nprint("Oi", n)\nprint("x", file=sys.stderr)\nsys.stdout.flush()\nprint(sys.stdout.writable())',
      entradas: ['Ana'],
    },
    r => {
      assert.equal(r.saida, 'Oi Ana\nTrue\n');
      assert.deepEqual(
        r.eventos.map(e => e[0]),
        ['pergunta', 'entrada', 'saida', 'aviso', 'saida']
      );
      assert.equal(r.entradas_usadas, 1);
    },
  ],
  'eventos ao vivo': [
    { codigo: 'print("vivo")', aoVivo: true },
    r => assert.deepEqual([r.saida, r.eventos], ['vivo\n', []]),
  ],
  'input sem linha': [{ codigo: 'input()' }, r => assert.equal(r.erro.tipo, 'EOFError')],
  'write só aceita texto': [
    { codigo: 'import sys\nsys.stdout.write(1)' },
    r => assert.deepEqual([r.erro.tipo, r.erro.linha], ['TypeError', 2]),
  ],
  'exit() não é erro': [{ codigo: 'print(1)\nexit()' }, r => assert.deepEqual([r.saida, r.erro], ['1\n', null])],
  'saída sem fim': [
    { codigo: 'while True:\n    try:\n        print("x" * 5000)\n    except Exception:\n        pass' },
    r => assert.equal(r.saida_cortada, true),
  ],
  'erro de sintaxe': [
    { codigo: 'x = 1\nprint("oi"' },
    r => assert.deepEqual([r.erro.tipo, r.erro.linha, r.erro.fase], ['SyntaxError', 2, 'programa']),
  ],
  'erro de sintaxe em outro texto': [
    { codigo: 'x = 1\nint(eval("1 +"))' },
    r => assert.deepEqual([r.erro.tipo, r.erro.linha], ['SyntaxError', 2]),
  ],
  'erro dentro de função aponta a linha mais funda': [
    { codigo: 'def f():\n    return 1 / 0\nf()' },
    r => {
      assert.equal(r.erro.linha, 2);
      assert.match(r.erro.texto, /Traceback[\s\S]*line 3[\s\S]*line 2/);
    },
  ],
  'exceção do aluno com __str__ defeituoso': [
    { codigo: 'class E(Exception):\n    def __str__(self):\n        return 42\nraise E()' },
    r => assert.deepEqual([r.erro.tipo, r.erro.mensagem, r.erro.linha], ['E', '', 4]),
  ],
  'exceção que o traceback não consegue descrever': [
    { codigo: 'class E(ExceptionGroup):\n    exceptions = 5\nraise E("grupo", [ValueError()])' },
    r => {
      assert.match(r.erro.texto, /^E: grupo/);
      assert.equal(r.erro.linha, 3);
    },
  ],
  'arquivos e semente': [
    {
      codigo: 'import random\nopen("b.txt", "w").write(open("a.txt").read() * 2)\nprint(random.random())',
      arquivos: { '../a.txt': 'oi' },
      arquivosEsperados: ['b.txt', 'nada.txt'],
      semente: 1,
    },
    r => {
      assert.deepEqual(r.arquivos, { 'b.txt': 'oioi', 'nada.txt': null });
      assert.equal(r.saida, '0.13436424411240122\n');
    },
  ],
  'retorno igual': [
    chamada('def f():\n    return [1, (2.0, "a"), {"k": None}]', 'f()', '[1, (2, "a"), {"k": None}]'),
    r => assert.equal(igual(r), true),
  ],
  'inteiros diferentes': [chamada('', '1', '2'), r => assert.equal(igual(r), false)],
  'True não é 1': [chamada('', '1', 'True'), r => assert.equal(igual(r), false)],
  'dicionário com chave a mais': [chamada('', '{"a": 1, "b": 2}', '{"a": 1}'), r => assert.equal(igual(r), false)],
  'retorno comprido é encurtado': [
    chamada('', '"x" * 9999', '"y"'),
    r => {
      assert.equal(r.chamada.retorno.length, 2001);
      assert.ok(r.chamada.retorno.endsWith('…'));
    },
  ],
  'retorno sem repr': [
    chamada('class A:\n    def __repr__(self):\n        raise ValueError', 'A()', '1'),
    r => assert.equal(r.chamada.retorno, '<valor sem representação>'),
  ],
  'exit() na chamada': [
    chamada('def f():\n    exit()', 'f()', '1'),
    r => assert.deepEqual(r.chamada, { retorno: '', esperado: '1', iguais: false }),
  ],
  'saída sem fim na chamada': [
    chamada('def f():\n    while True:\n        print("x" * 5000)', 'f()', '1'),
    r => assert.equal(r.saida_cortada, true),
  ],
  'erro na chamada': [
    chamada('', 'nada()', '1'),
    r => assert.deepEqual([r.erro.tipo, r.erro.fase], ['NameError', 'chamada']),
  ],
};

test(`harness: cada caso devolve o resultado certo e pelo menos ${LIMITE}% das linhas rodam`, async t => {
  const py = await loadPyodide();
  py.globals.set('fonte', ler('../src/py/harness.py'));
  py.globals.set('pedidos', JSON.stringify(Object.values(CASOS).map(([pedido]) => pedido)));
  py.runPython(ler('./apoio/medir_harness.py'));
  const { total, faltando, resultados, eventos } = JSON.parse(py.globals.get('relatorio'));
  for (const [i, [nome, [, conferir]]] of Object.entries(CASOS).entries())
    await t.test(nome, () => conferir(resultados[i]));
  assert.deepEqual(eventos, [
    ['saida', 'vivo'],
    ['saida', '\n'],
  ]);
  const pct = ((total - faltando.length) / total) * 100;
  t.diagnostic(
    `src/py/harness.py: ${pct.toFixed(2)}% das ${total} linhas; faltando: ${faltando.join(', ') || 'nenhuma'}`
  );
  assert.ok(total > 100, `linhas demais ficaram de fora da conta: ${total}`);
  assert.ok(pct >= LIMITE, `cobertura do harness em ${pct.toFixed(2)}%; linhas sem teste: ${faltando.join(', ')}`);
});
