// Roda o harness de verdade, no mesmo Pyodide que vai para o site.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { criarPython } from '../scripts/lib/python.mjs';
import { montarPedido, avaliarTeste } from '../src/js/nucleo/correcao.js';
import { explicarErro } from '../src/js/nucleo/erros-python.js';

const py = criarPython();
after(() => py.encerrar());
const rodar = (codigo, extra = {}, tempoMs = 20000) => py.executar({ codigo, ...extra }, { tempoMs });

test('print vira saída; input lê do campo Entradas e a pergunta não entra na saída comparada', async () => {
  const r = await rodar('nome = input("Seu nome: ")\nprint("Oi,", nome)', { entradas: ['Ana'] });
  assert.equal(r.erro, null);
  assert.equal(r.saida, 'Oi, Ana\n');
  assert.deepEqual(r.eventos, [
    ['pergunta', 'Seu nome: '],
    ['entrada', 'Ana\n'],
    ['saida', 'Oi, Ana\n'],
  ]);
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
  const real = await rodar('def media(a, b):\n    return (a + b) / 2\n', {
    chamada: 'media(0.1, 0.2)',
    esperado: '0.15',
  });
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
  const r = await rodar(
    'with open("nomes.txt") as f:\n    linhas = f.read().split()\nwith open("total.txt", "w") as f:\n    f.write(str(len(linhas)))',
    { arquivos: { 'nomes.txt': 'Ana\nBia\nCaio\n' }, arquivosEsperados: ['total.txt', 'nao-existe.txt'] }
  );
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

test('erros reais do Python desta versão caem na explicação certa', async () => {
  const casos = [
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
  const errados = [];
  for (const [codigo, titulo] of casos) {
    const { erro } = await rodar(codigo);
    const obtido = erro ? explicarErro(erro) : { titulo: '(não deu erro)', dicas: [] };
    if (obtido.titulo !== titulo)
      errados.push(
        `${JSON.stringify(codigo)} [${erro?.tipo}: ${erro?.mensagem}] -> ${obtido.titulo} (esperado: ${titulo})`
      );
  }
  assert.deepEqual(errados, []);
});

test('dicas usam a sugestão do próprio Python e reconhecem entrada vazia', async () => {
  const dicas = async codigo => explicarErro((await rodar(codigo)).erro).dicas.join(' ');
  assert.match(await dicas('nome = 1\nprint(nme)'), /quis escrever "nome"/);
  assert.match(await dicas('"a".uper()'), /quis escrever "upper"/);
  assert.ok(!/quis escrever/.test(await dicas('(5).xyz')), 'sem nome parecido, sem palpite');
  assert.match(await dicas('int("")'), /O texto estava vazio/);
  assert.match(explicarErro((await rodar('class Conta: pass\nConta() + 1')).erro).explicacao, /do tipo Conta e/);
});

test('pedido que o harness não entende rejeita a promessa sem derrubar o Python', async () => {
  await assert.rejects(py.executar({ codigo: 'x', entradas: 5 }), /not iterable/);
  assert.equal((await rodar('print(1)')).saida, '1\n');
});
