import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizarSaida,
  simplificar,
  linhasDeEntrada,
  montarPedido,
  avaliarTeste,
  arquivosParaRodar,
  eventosParaTexto,
  LIMITE_CODIGO,
  LIMITE_ENTRADAS,
} from '../src/js/nucleo/correcao.js';
import { explicarErro, PAGINAS_DE_ERRO } from '../src/js/nucleo/erros-python.js';

const ok = (saida, extra = {}) => ({ saida, eventos: [], erro: null, chamada: null, arquivos: {}, ...extra });

test('normalizarSaida ignora \\r, espaços no fim da linha e linhas vazias no fim', () => {
  assert.equal(normalizarSaida('a  \r\nb\t\n\n\n'), 'a\nb');
  assert.equal(normalizarSaida('  recuo fica\n'), '  recuo fica');
  assert.equal(normalizarSaida(null), '');
});

test('linhasDeEntrada: uma entrada por linha, linha vazia no meio conta, limite respeitado', () => {
  assert.deepEqual(linhasDeEntrada('Ana\n20\n'), ['Ana', '20']);
  assert.deepEqual(linhasDeEntrada('a\n\nb'), ['a', '', 'b']);
  assert.deepEqual(linhasDeEntrada(''), []);
  assert.equal(linhasDeEntrada('x\n'.repeat(1000)).length, LIMITE_ENTRADAS);
});

test('montarPedido limita o tamanho do código e não repassa campos estranhos', () => {
  const p = montarPedido('x'.repeat(LIMITE_CODIGO + 50), {
    entrada: ['1'],
    semente: 7,
    chamada: 'f(1)',
    esperado: '2',
    lixo: '<script>',
  });
  assert.equal(p.codigo.length, LIMITE_CODIGO);
  assert.deepEqual(Object.keys(p).sort(), ['chamada', 'codigo', 'entradas', 'esperado', 'semente']);
});

test('saída exata: passa quando igual, falha com mensagem útil quando diferente', () => {
  const teste = { saida: 'Olá, mundo!\n' };
  assert.equal(avaliarTeste(teste, ok('Olá, mundo!\n')).passou, true);
  assert.equal(avaliarTeste(teste, ok('Olá, mundo!   \n\n')).passou, true);
  const quase = avaliarTeste(teste, ok('ola mundo\n'));
  assert.equal(quase.passou, false);
  assert.match(quase.mensagem, /Quase/);
  const vazio = avaliarTeste(teste, ok(''));
  assert.match(vazio.mensagem, /print\(\)/);
  const linhas = avaliarTeste(teste, ok('Digite: \nOlá, mundo!\n'));
  assert.match(linhas.mensagem, /1 linha\(s\) e a sua tem 2/);
  assert.equal(simplificar('Olá,   MUNDO!'), 'ola mundo');
});

test('modo contem: linhas esperadas precisam aparecer, na ordem', () => {
  const teste = { saida: 'Total: 10\nFim', modo: 'contem' };
  assert.equal(avaliarTeste(teste, ok('Bem-vindo\nTotal: 10 reais\n...\nFim\n')).passou, true);
  assert.equal(avaliarTeste(teste, ok('Fim\nTotal: 10\n')).passou, false);
});

test('erro, tempo esgotado e saída cortada reprovam o teste', () => {
  const teste = { saida: 'x' };
  assert.equal(avaliarTeste(teste, { tempoEsgotado: true }).motivo, 'tempo');
  assert.equal(avaliarTeste(teste, ok('x', { saida_cortada: true })).motivo, 'saida-grande');
  const r = avaliarTeste(
    teste,
    ok('x', { erro: { tipo: 'NameError', mensagem: "name 'y' is not defined", fase: 'programa' } })
  );
  assert.equal(r.passou, false);
  assert.equal(r.motivo, 'erro');
  assert.equal(avaliarTeste(teste, null).passou, false);
});

test('teste de função: compara o retorno e explica o None', () => {
  const teste = { chamada: 'dobro(4)', esperado: '8' };
  assert.equal(avaliarTeste(teste, ok('', { chamada: { iguais: true, retorno: '8', esperado: '8' } })).passou, true);
  const r = avaliarTeste(teste, ok('8\n', { chamada: { iguais: false, retorno: 'None', esperado: '8' } }));
  assert.equal(r.passou, false);
  assert.match(r.mensagem, /return/);
  const semFuncao = avaliarTeste(
    teste,
    ok('', { erro: { tipo: 'NameError', mensagem: "name 'dobro' is not defined", fase: 'chamada' } })
  );
  assert.match(semFuncao.mensagem, /"dobro"/);
});

test('teste de arquivo: confere existência e conteúdo', () => {
  const teste = { arquivosEsperados: { 'notas.txt': 'a\nb\n' } };
  assert.equal(avaliarTeste(teste, ok('', { arquivos: { 'notas.txt': 'a\nb' } })).passou, true);
  assert.match(avaliarTeste(teste, ok('', { arquivos: { 'notas.txt': null } })).mensagem, /não existe/);
  assert.equal(avaliarTeste(teste, ok('', { arquivos: { 'notas.txt': 'a\n' } })).motivo, 'arquivo');
});

test('eventosParaTexto junta a conversa do programa como texto puro', () => {
  assert.equal(
    eventosParaTexto([
      ['pergunta', 'Nome: '],
      ['entrada', 'Ana\n'],
      ['saida', 'Oi, Ana\n'],
    ]),
    'Nome: Ana\nOi, Ana\n'
  );
  assert.equal(eventosParaTexto(null), '');
});

test('explicarErro traduz os erros mais comuns e aponta a página certa', () => {
  const casos = [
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
  for (const [tipo, mensagem, esperado] of casos) {
    const e = explicarErro({ tipo, mensagem, linha: 3 });
    assert.ok(e.titulo && e.explicacao && Array.isArray(e.dicas), tipo);
    assert.match(`${e.titulo} ${e.explicacao} ${e.dicas.join(' ')}`, esperado, tipo);
    assert.equal(e.linha, 3);
    if (PAGINAS_DE_ERRO[tipo]) assert.equal(e.pagina, PAGINAS_DE_ERRO[tipo]);
  }
});

test('explicarErro aguenta entrada estranha e não deixa escolher página por __proto__', () => {
  assert.equal(explicarErro(null).tipo, 'Erro');
  assert.equal(explicarErro({ tipo: '__proto__', mensagem: 'x' }).pagina, null);
  assert.equal(explicarErro({ tipo: 'constructor', mensagem: 'x' }).pagina, null);
  assert.equal(explicarErro({ tipo: 'ErroInventado', mensagem: 'x', linha: -5 }).linha, null);
  assert.ok(explicarErro({ tipo: 'X'.repeat(500), mensagem: 'y'.repeat(5000) }).tipo.length <= 60);
});

test('arquivos do botão Rodar: os do primeiro teste que traz arquivo, em cópia', () => {
  assert.equal(arquivosParaRodar([]), null);
  assert.equal(arquivosParaRodar([{ arquivos: {} }, { entrada: ['1'] }]), null);
  const testes = [{ arquivos: {} }, { arquivos: { 'a.txt': 'um\n' } }, { arquivos: { 'a.txt': 'dois\n' } }];
  const r = arquivosParaRodar(testes);
  assert.deepEqual(r, { 'a.txt': 'um\n' });
  r['a.txt'] = 'mudou';
  assert.equal(testes[1].arquivos['a.txt'], 'um\n');
});

test('mensagens da correção para casos raros', () => {
  const erro = extra => ok('', { erro: { tipo: 'NameError', fase: 'chamada', ...extra } });
  const teste = { chamada: 'f()', esperado: '8' };
  assert.match(avaliarTeste(teste, erro({})).mensagem, /não encontrou no seu código o nome pedido/);
  assert.match(avaliarTeste(teste, erro({ tipo: 'TypeError' })).mensagem, /deu erro quando o teste usou/);
  const semRetorno = avaliarTeste(teste, ok('', { chamada: null }));
  assert.deepEqual([semRetorno.passou, semRetorno.esperado], [false, '8']);
  assert.match(avaliarTeste({ arquivosEsperados: { 'a.txt': '1' } }, { saida: '', erro: null }).mensagem, /não existe/);
  assert.equal(
    avaliarTeste({ saida: 'a\n\nb', modo: 'contem' }, ok('a\nb')).passou,
    true,
    'linha vazia no esperado não conta'
  );
  assert.match(avaliarTeste({ saida: 'a', modo: 'contem' }, ok('b')).mensagem, /precisa conter/);
  assert.match(avaliarTeste({ saida: 'a' }, ok('b')).mensagem, /ficou diferente/);
});

test('montarPedido leva arquivos para o Python e aguenta código e entradas ausentes', () => {
  const p = montarPedido(undefined, { arquivos: { 'a.txt': '1' }, arquivosEsperados: { 'b.txt': '2' } });
  assert.deepEqual(p, { codigo: '', entradas: [], arquivos: { 'a.txt': '1' }, arquivosEsperados: ['b.txt'] });
  assert.deepEqual(linhasDeEntrada(null), []);
  assert.equal(arquivosParaRodar(), null);
});
