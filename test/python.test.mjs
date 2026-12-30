// Roda o harness de verdade, no mesmo Pyodide que vai para o site.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { criarPython } from '../scripts/lib/python.mjs';
import { montarPedido, avaliarTeste } from '../src/js/nucleo/correcao.js';

const py = criarPython();
after(() => py.encerrar());
const rodar = (codigo, extra = {}, tempoMs = 20000) => py.executar({ codigo, ...extra }, { tempoMs });

test('print vira saída; input lê do campo Entradas e a pergunta não entra na saída comparada', async () => {
  const r = await rodar('nome = input("Seu nome: ")\nprint("Oi,", nome)', { entradas: ['Ana'] });
  assert.equal(r.erro, null);
  assert.equal(r.saida, 'Oi, Ana\n');
  assert.deepEqual(r.eventos, [['pergunta', 'Seu nome: '], ['entrada', 'Ana\n'], ['saida', 'Oi, Ana\n']]);
});

test('input sem entrada disponível dá EOFError explicado em português', async () => {
  const r = await rodar('a = input()\nb = input()', { entradas: ['1'] });
  assert.equal(r.erro.tipo, 'EOFError');
  assert.match(r.erro.mensagem, /Entradas/);
  assert.equal(r.erro.linha, 2);
});

test('erros trazem tipo, linha e traceback só com o código do aluno', async () => {
  const nome = await rodar('x = 1\nprint(y)');
  assert.equal(nome.erro.tipo, 'NameError');
  assert.equal(nome.erro.linha, 2);
  assert.ok(nome.erro.texto.includes('programa.py'));
  assert.ok(!/harness|_pyodide|<exec>/.test(nome.erro.texto), nome.erro.texto);
  const sintaxe = await rodar('print("oi"');
  assert.equal(sintaxe.erro.tipo, 'SyntaxError');
  const recuo = await rodar('if True:\nprint(1)');
  assert.equal(recuo.erro.tipo, 'IndentationError');
  const zero = await rodar('print("antes")\nprint(1 / 0)');
  assert.equal(zero.erro.tipo, 'ZeroDivisionError');
  assert.equal(zero.saida, 'antes\n');
});

test('teste por chamada compara valor e tipo', async () => {
  const codigo = 'def dobro(n):\n    return n * 2\n';
  const certo = await rodar(codigo, { chamada: 'dobro(4)', esperado: '8' });
  assert.equal(certo.chamada.iguais, true);
  const errado = await rodar('def dobro(n):\n    print(n * 2)\n', { chamada: 'dobro(4)', esperado: '8' });
  assert.equal(errado.chamada.iguais, false);
  assert.equal(errado.chamada.retorno, 'None');
  const texto = await rodar('def dobro(n):\n    return str(n * 2)\n', { chamada: 'dobro(4)', esperado: '8' });
  assert.equal(texto.chamada.iguais, false);
  const real = await rodar('def media(a, b):\n    return (a + b) / 2\n', { chamada: 'media(0.1, 0.2)', esperado: '0.15' });
  assert.equal(real.chamada.iguais, true);
  const falta = await rodar('x = 1', { chamada: 'dobro(4)', esperado: '8' });
  assert.equal(falta.erro.tipo, 'NameError');
  assert.equal(falta.erro.fase, 'chamada');
});

test('laço infinito é interrompido pelo tempo limite e o Python volta a funcionar', async () => {
  const r = await rodar('while True:\n    pass', {}, 1500);
  assert.deepEqual(r, { tempoEsgotado: true });
  const depois = await rodar('print(2 + 2)');
  assert.equal(depois.saida, '4\n');
});

test('saída gigante é cortada em vez de travar', async () => {
  const r = await rodar('while True:\n    print("x" * 1000)');
  assert.equal(r.saida_cortada, true);
  assert.ok(r.saida.length <= 70000);
});

test('uma execução não vaza variáveis nem arquivos para a seguinte', async () => {
  await rodar('segredo = 123\nopen("a.txt", "w").write("oi")');
  const r = await rodar('import os\nprint("segredo" in dir(), os.path.exists("a.txt"))');
  assert.equal(r.saida, 'False False\n');
});

test('arquivos de teste: o programa lê o que o teste fornece e o teste lê o que o programa grava', async () => {
  const r = await rodar('with open("nomes.txt") as f:\n    linhas = f.read().split()\nwith open("total.txt", "w") as f:\n    f.write(str(len(linhas)))', { arquivos: { 'nomes.txt': 'Ana\nBia\nCaio\n' }, arquivosEsperados: ['total.txt', 'nao-existe.txt'] });
  assert.equal(r.erro, null);
  assert.equal(r.arquivos['total.txt'], '3');
  assert.equal(r.arquivos['nao-existe.txt'], null);
});

test('semente fixa torna o random previsível', async () => {
  const a = await rodar('import random\nprint(random.randint(1, 100))', { semente: 42 });
  const b = await rodar('import random\nprint(random.randint(1, 100))', { semente: 42 });
  assert.equal(a.saida, b.saida);
});

test('texto com cara de HTML impresso pelo programa volta como texto puro, sem alteração', async () => {
  const r = await rodar('texto = "<img src=x onerror=alert(1)>"\nprint(texto)');
  assert.equal(r.saida, '<img src=x onerror=alert(1)>\n');
});

test('fluxo completo de correção: solução certa passa, solução errada reprova', async () => {
  const teste = { entrada: ['7'], saida: 'Ímpar\n' };
  const certa = 'n = int(input("Número: "))\nprint("Par" if n % 2 == 0 else "Ímpar")';
  const errada = 'n = int(input("Número: "))\nprint("Par")';
  assert.equal(avaliarTeste(teste, await py.executar(montarPedido(certa, teste), { tempoMs: 20000 })).passou, true);
  const v = avaliarTeste(teste, await py.executar(montarPedido(errada, teste), { tempoMs: 20000 }));
  assert.equal(v.passou, false);
  assert.equal(v.obtido, 'Par');
});
