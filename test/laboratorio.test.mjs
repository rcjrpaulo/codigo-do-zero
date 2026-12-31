// Telas de código: exemplos, exercícios, interpretador livre, editor e o dono do Web Worker.
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { abrirPagina, respirar, WorkerFalso } from './apoio/navegador.mjs';
import { construir } from './apoio/mini-site.mjs';

const site = construir('laboratorio');
assert.equal(site.codigo, 0, site.texto);
const AULA = site.pagina('python/erros-sao-normais');
const SEGUNDA = site.pagina('python/segunda-aula');
const LIVRE = site.pagina('interpretador-python-online');
const EXTRA = site.pagina('exercicios-de-python-resolvidos/facil-extra');
const CSP_TEXTO = '<img src=x onerror=alert(1)>';

const saida = (texto, extra = {}) => ({
  saida: texto,
  eventos: [],
  erro: null,
  chamada: null,
  arquivos: {},
  saida_cortada: false,
  entradas_usadas: 0,
  entradas_total: 0,
  ...extra,
});

/** Worker que responde na hora: `rodar(pedido)` devolve {eventos, resultado}; `teste(pedido)` devolve o resultado. */
function pythonFalso({ rodar = () => ({}), teste } = {}) {
  return (w, msg) => {
    w.falar({ tipo: 'carregando' });
    w.falar({ tipo: 'pronto' });
    if (msg.tipo === 'rodar') {
      const { eventos = [], resultado = saida('') } = rodar(msg.pedido);
      w.falar({ tipo: 'inicio', id: msg.id });
      w.falar({ tipo: 'eventos', id: msg.id, eventos });
      w.falar({ tipo: 'fim', id: msg.id, resultado });
    } else {
      msg.pedidos.forEach((p, i) => {
        w.falar({ tipo: 'inicio', id: msg.id });
        w.falar({ tipo: 'teste', id: msg.id, indice: i, resultado: teste(p, i) });
      });
      w.falar({ tipo: 'fim', id: msg.id });
    }
  };
}

async function abrir(html, op) {
  const pg = abrirPagina(html, op);
  const m = await pg.importar('laboratorio.js');
  m.iniciar();
  pg.labs = pg.$$('[data-lab]');
  pg.no = (lab, s) => lab.querySelector(s);
  pg.rodar = async lab => {
    pg.clicar(lab.querySelector('.botao-rodar'));
    await respirar();
  };
  pg.verificar = async lab => {
    pg.clicar(lab.querySelector('.botao-verificar'));
    await respirar();
  };
  pg.painel = lab => lab.querySelector('.lab-saida:not([data-estatica])');
  return pg;
}

beforeEach(() => WorkerFalso.zerar());

test('exemplo: Rodar troca a saída pronta pela saída ao vivo, sempre como texto', async () => {
  const pg = await abrir(AULA);
  const lab = pg.labs[0];
  assert.ok(lab.classList.contains('lab-pronto'));
  assert.ok(lab.querySelector('[data-estatica]'));
  WorkerFalso.zerar(
    pythonFalso({
      rodar: () => ({
        eventos: [
          ['saida', CSP_TEXTO],
          ['saida', '!'],
          ['pergunta', 'Nome: '],
          ['entrada', 'Ana\n'],
          ['aviso', 'cuidado'],
        ],
        resultado: saida('x'),
      }),
    })
  );
  await pg.rodar(lab);
  assert.equal(lab.querySelector('[data-estatica]'), null);
  const pre = pg.painel(lab).querySelector('pre.saida');
  assert.equal(pre.textContent, `${CSP_TEXTO}!Nome: Ana\ncuidado`);
  assert.equal(pre.querySelector('img'), null);
  assert.equal(pre.querySelector('.digitado').textContent, 'Ana\n');
  assert.equal(pre.querySelector('.aviso-saida').textContent, 'cuidado');
  assert.equal(WorkerFalso.atual.pedidos[0].pedido.codigo, 'print("Olá")');
  assert.match(
    WorkerFalso.atual.pedidos[0].config.pyodide,
    /^https:\/\/rcjrpaulo\.github\.io\/codigo-do-zero\/assets\/pyodide-/
  );
  assert.match(WorkerFalso.atual.pedidos[0].config.harness, /\/codigo-do-zero\/assets\/v-[0-9a-f]+\/py\/harness\.py$/);
  assert.equal(lab.querySelector('.botao-rodar').disabled, false);
});

test('exemplo: programa mudo, erro explicado com link e linha marcada no editor', async () => {
  const pg = await abrir(AULA);
  const lab = pg.labs[1];
  WorkerFalso.zerar(pythonFalso({ rodar: () => ({}) }));
  await pg.rodar(lab);
  assert.match(pg.painel(lab).textContent, /não mostrou nada na tela/);
  assert.equal(pg.painel(lab).querySelector('pre.saida').hidden, true);

  const erro = e => WorkerFalso.zerar(pythonFalso({ rodar: () => ({ resultado: saida('', { erro: e }) }) }));
  erro({ tipo: 'NameError', mensagem: "name 'nome' is not defined", linha: 2, texto: `Traceback ${CSP_TEXTO}` });
  WorkerFalso.todos.push(WorkerFalso.atual);
  pg.clicar(lab.querySelector('.botao-leve')); // Editar
  const area = lab.querySelector('.editor-texto');
  Object.defineProperty(area, 'clientHeight', { value: 200 });
  await pg.rodar(lab);
  const painel = pg.painel(lab);
  assert.equal(painel.querySelector('.saida-erro').textContent, `Traceback ${CSP_TEXTO}`);
  assert.equal(painel.querySelector('.erro-linha').textContent, 'linha 2');
  assert.equal(
    painel.querySelector('.erro-explicado a').getAttribute('href'),
    '/codigo-do-zero/erros-do-python/nameerror/'
  );
  assert.equal(lab.querySelector('.editor-marca').hidden, false);
  assert.equal(lab.querySelector('.editor-marca').style.top, '24px');

  erro({ tipo: 'EOFError', mensagem: 'fim', linha: null, texto: '' });
  assert.equal(lab.querySelector('.lab-entradas').hidden, true);
  await pg.rodar(lab);
  assert.equal(lab.querySelector('.lab-entradas').hidden, false, 'mostra o campo Entradas quando falta entrada');
  assert.equal(pg.painel(lab).querySelector('.saida-erro').textContent, 'EOFError: fim');
  assert.equal(pg.painel(lab).querySelector('.erro-explicado a'), null, 'erro sem página publicada não ganha link');

  erro({ tipo: 'AssertionError', mensagem: '', linha: null, texto: 'x' });
  await pg.rodar(lab);
  assert.match(
    pg.painel(lab).querySelector('.erro-titulo').textContent,
    /assert\) falhou/,
    'assert sem mensagem também é explicado'
  );
  assert.equal(pg.painel(lab).querySelector('.erro-explicado ul'), null);
});

test('exemplo com entradas: usa as linhas do campo; Editar, digitar e Restaurar', async () => {
  const pg = await abrir(AULA);
  const lab = pg.labs[2];
  const pedidos = [];
  WorkerFalso.zerar(
    pythonFalso({
      rodar: p => {
        pedidos.push(p);
        return { resultado: saida('', { entradas_total: 2 }) };
      },
    })
  );
  assert.equal(lab.querySelector('.lab-entradas').hidden, false);
  await pg.rodar(lab);
  assert.deepEqual(pedidos[0].entradas, ['Ana', '20']);
  const [editar, restaurar] = [...lab.querySelectorAll('.botao-leve')];
  assert.equal(restaurar.textContent, 'Restaurar');
  assert.equal(restaurar.hidden, true);
  pg.clicar(editar);
  pg.clicar(editar);
  assert.equal(lab.querySelectorAll('.editor').length, 1, 'tocar duas vezes não cria dois editores');
  assert.equal(pg.document.activeElement, lab.querySelector('.editor-texto'));
  assert.equal(editar.hidden, true);
  pg.digitar(lab.querySelector('.editor-texto'), 'print(1)');
  lab.querySelector('.entradas-texto').value = 'Bia';
  assert.equal(restaurar.hidden, false);
  await pg.rodar(lab);
  assert.deepEqual([pedidos[1].codigo, pedidos[1].entradas], ['print(1)', ['Bia']]);
  pg.clicar(restaurar);
  assert.match(lab.querySelector('.editor-texto').value, /^n = input/);
  assert.equal(lab.querySelector('.entradas-texto').value, 'Ana\n20');
  assert.equal(restaurar.hidden, true);
  assert.equal(pg.painel(lab).hidden, true);
});

test('Parar interrompe o laço infinito e o próximo Rodar usa um worker novo', async () => {
  const pg = await abrir(AULA);
  const [lab, outro] = pg.labs;
  pg.clicar(lab.querySelector('.botao-rodar'));
  assert.match(
    lab.querySelector('.lab-estado').textContent,
    /Preparando o Python… Na primeira vez o navegador baixa cerca de 7 MB/
  );
  assert.equal(lab.querySelector('.botao-parar').hidden, false);
  WorkerFalso.atual.falar({ tipo: 'pronto' });
  assert.equal(lab.querySelector('.lab-estado').textContent, 'Rodando…');
  await pg.rodar(outro);
  assert.match(outro.querySelector('.lab-estado').textContent, /Outro código está rodando nesta página\. Espere/);
  pg.clicar(lab.querySelector('.botao-parar'));
  await respirar();
  assert.match(pg.painel(lab).textContent, /interrompido por você/);
  assert.equal(WorkerFalso.todos[0].encerrado, true);
  assert.equal(lab.querySelector('.botao-parar').hidden, true);
  await pg.rodar(lab);
  assert.equal(WorkerFalso.todos.length, 2);
  pg.clicar(lab.querySelector('.botao-parar'));
  await respirar();
});

test('tempo limite: 15 s de programa viram aviso; falha ao carregar o Python também é explicada', async t => {
  const pg = await abrir(AULA);
  const lab = pg.labs[0];
  t.mock.timers.enable({ apis: ['setTimeout'] });
  pg.clicar(lab.querySelector('.botao-rodar'));
  WorkerFalso.atual.falar({ tipo: 'inicio', id: 1 });
  t.mock.timers.tick(14999);
  assert.equal(WorkerFalso.atual.encerrado, false);
  t.mock.timers.tick(1);
  t.mock.timers.reset();
  await respirar();
  assert.equal(WorkerFalso.atual.encerrado, true);
  assert.match(pg.painel(lab).textContent, /passou de 15 segundos/);

  WorkerFalso.zerar((w, msg) => w.falar({ tipo: 'falha', id: msg.id }));
  await pg.rodar(lab);
  assert.match(pg.painel(lab).textContent, /Não foi possível carregar o Python/);
});

test('saída demais: a tela para de crescer e o aviso aparece', async () => {
  const pg = await abrir(AULA);
  const lab = pg.labs[0];
  WorkerFalso.zerar(
    pythonFalso({
      rodar: () => ({
        eventos: [
          ['saida', 'a'.repeat(59000)],
          ['saida', 'b'.repeat(5000)],
          ['saida', 'c'],
        ],
        resultado: saida('', { saida_cortada: true }),
      }),
    })
  );
  await pg.rodar(lab);
  assert.equal(pg.painel(lab).querySelector('pre.saida').textContent.length, 59000);
  assert.match(pg.painel(lab).textContent, /mostrou texto demais/);
});

test('código maior que o limite nem chega ao Python', async () => {
  const pg = await abrir(LIVRE);
  const lab = pg.labs[0];
  pg.digitar(lab.querySelector('.editor-texto'), 'x'.repeat(20001));
  await pg.rodar(lab);
  assert.match(lab.querySelector('.lab-estado').textContent, /grande demais/);
  assert.equal(WorkerFalso.todos.length, 0);
});

test('interpretador livre: guarda o rascunho, volta com ele e Recomeçar apaga', async () => {
  const pg = await abrir(LIVRE);
  const lab = pg.labs[0];
  const original = lab.querySelector('.editor-texto').value;
  assert.equal(lab.querySelector('.entradas-texto').value, 'Ana');
  pg.digitar(lab.querySelector('.editor-texto'), 'print("meu")');
  assert.equal(pg.window.localStorage.getItem('cdz:rascunho:livre.editor'), 'print("meu")');
  const volta = await abrir(LIVRE, { guardado: { 'cdz:rascunho:livre.editor': 'nome = input()' } });
  const lab2 = volta.labs[0];
  assert.equal(lab2.querySelector('.editor-texto').value, 'nome = input()');
  const recomecar = lab2.querySelector('.botao-leve');
  assert.equal(recomecar.hidden, false);
  volta.clicar(recomecar);
  assert.equal(lab2.querySelector('.editor-texto').value, original);
  assert.equal(volta.window.localStorage.length, 0);
  volta.digitar(lab2.querySelector('.editor-texto'), 'a');
  volta.digitar(lab2.querySelector('.editor-texto'), original);
  assert.equal(volta.window.localStorage.length, 0, 'voltar ao código original apaga o rascunho');
});

test('exercício: errar mostra detalhes do primeiro teste e libera a solução; acertar grava e leva ao próximo', async () => {
  const pg = await abrir(AULA);
  const secao = pg.$('[data-exercicio="erros-sao-normais.dobro"]');
  const lab = secao.querySelector('[data-lab]');
  const solucao = secao.querySelector('details.solucao');
  const [dica1, dica2] = secao.querySelectorAll('details.dica');
  assert.equal(secao.querySelector('.rotulo-codigo').textContent, 'Seu código');
  assert.ok(solucao.classList.contains('travada'));
  assert.equal(dica2.hidden, true);

  solucao.open = true;
  await respirar(5);
  assert.equal(solucao.open, false);
  WorkerFalso.zerar(pythonFalso({ teste: p => saida(p.entradas[0] === '4' ? '' : '9\n') }));
  assert.match(secao.querySelector('.solucao-aviso').textContent, /Tente pelo menos uma vez/);

  await pg.verificar(lab);
  assert.match(lab.querySelector('.resumo-testes').textContent, /passou em 0 de 2 testes/);
  assert.equal(pg.document.activeElement, lab.querySelector('.resumo-testes'));
  const itens = [...lab.querySelectorAll('.lista-testes > li')];
  assert.match(itens[0].textContent, /Não passou Quatro.*Entradas usadas4Esperado8Seu programa mostrou\(nada\)/s);
  assert.deepEqual(
    itens.map(i => i.querySelector('details').open),
    [true, false]
  );
  assert.match(lab.querySelector('.lab-resultado').textContent, /Abra a Dica 1/);
  assert.equal(solucao.classList.contains('travada'), false);
  assert.deepEqual(pg.guardado('cdz:progresso').exercicios['erros-sao-normais.dobro'], { ok: false, t: 1, em: null });

  dica1.open = true;
  await respirar(5);
  assert.equal(dica2.hidden, false);
  solucao.open = true;
  await respirar(5);
  assert.equal(solucao.open, true);
  await pg.verificar(lab);
  assert.ok(
    !/Abra a Dica 1/.test(lab.querySelector('.lab-resultado').textContent),
    'não manda abrir a dica que já está aberta'
  );

  WorkerFalso.responder = pythonFalso({ teste: p => saida(`${Number(p.entradas[0]) * 2}\n`) });
  await pg.verificar(lab);
  assert.match(lab.querySelector('.resumo-ok').textContent, /passou nos 2 testes/);
  assert.equal(secao.querySelectorAll('.selo-feito').length, 1);
  assert.equal(lab.querySelector('.proximo-passo a').getAttribute('href'), '#exercicio-funcao');
  assert.equal(pg.guardado('cdz:progresso').exercicios['erros-sao-normais.dobro'].ok, true);
  await pg.verificar(lab);
  assert.equal(secao.querySelectorAll('.selo-feito').length, 1, 'o selo não se repete');
});

test('exercício de função: erro na chamada, retorno errado e, ao acertar, link para o quiz', async () => {
  const pg = await abrir(AULA);
  const secao = pg.$('[data-exercicio="erros-sao-normais.funcao"]');
  const lab = secao.querySelector('[data-lab]');
  const responder = r => {
    WorkerFalso.responder = pythonFalso({ teste: () => r });
  };
  const area = lab.querySelector('.editor-texto');
  Object.defineProperty(area, 'clientHeight', { value: 200 });

  responder(
    saida('', {
      erro: { tipo: 'NameError', mensagem: "name 'dobro' is not defined", linha: 1, texto: '', fase: 'chamada' },
    })
  );
  await pg.verificar(lab);
  assert.match(lab.querySelector('.teste-mensagem').textContent, /procurou por "dobro"/);
  assert.match(lab.querySelector('.resumo-testes').textContent, /passou em 0 de 1 teste\./);
  assert.equal(lab.querySelector('.editor-marca').hidden, true);

  responder(saida('', { erro: { tipo: 'NameError', mensagem: 'x', linha: 1, texto: 'cru', fase: 'programa' } }));
  await pg.verificar(lab);
  assert.equal(lab.querySelector('.editor-marca').hidden, false);
  assert.equal(lab.querySelector('.teste-detalhe .saida-erro').textContent, 'cru');

  responder(saida('', { chamada: { iguais: false, retorno: 'None', esperado: '4' } }));
  await pg.verificar(lab);
  assert.match(lab.querySelector('.teste-detalhe').textContent, /Esperado4Seu programa mostrouNone/);

  responder(saida('', { chamada: { iguais: true, retorno: '4', esperado: '4' } }));
  await pg.verificar(lab);
  assert.match(lab.querySelector('.resumo-ok').textContent, /passou no teste\./);
  assert.equal(lab.querySelector('.proximo-passo a').getAttribute('href'), '#quiz-titulo');
});

test('exercício com arquivo: Rodar já entrega o arquivo do teste; o último leva à solução', async () => {
  const pg = await abrir(SEGUNDA, {
    guardado: {
      'cdz:progresso': JSON.stringify({ v: 1, exercicios: { 'segunda-aula.ultimo': { ok: true, t: 1, em: null } } }),
    },
  });
  const arquivo = pg.$('[data-exercicio="segunda-aula.arquivo"] [data-lab]');
  assert.match(arquivo.querySelector('.lab-arquivos').textContent, /já tem o arquivo notas\.txt/);
  const pedidos = [];
  WorkerFalso.responder = pythonFalso({
    rodar: p => {
      pedidos.push(p);
      return {};
    },
    teste: () => saida('8\n'),
  });
  await pg.rodar(arquivo);
  assert.deepEqual(pedidos[0].arquivos, { 'notas.txt': '7' });

  const secao = pg.$('[data-exercicio="segunda-aula.ultimo"]');
  assert.ok(secao.classList.contains('feito'), 'exercício já resolvido abre marcado');
  assert.equal(secao.querySelector('.solucao').classList.contains('travada'), false);
  const lab = secao.querySelector('[data-lab]');
  await pg.verificar(lab);
  const link = lab.querySelector('.proximo-passo a');
  assert.equal(link.textContent, 'Ver a solução comentada');
  pg.clicar(link);
  assert.equal(secao.querySelector('.solucao').open, true);
});

test('exercício extra: solução livre desde o começo', async () => {
  const pg = await abrir(EXTRA);
  const solucao = pg.$('details.solucao');
  assert.equal(solucao.classList.contains('travada'), false);
  solucao.open = true;
  await respirar(5);
  assert.equal(solucao.open, true);
});

test('correção interrompida, sem tempo ou sem Python não conta como tentativa indevida', async t => {
  const pg = await abrir(AULA);
  const lab = pg.$('[data-exercicio="erros-sao-normais.dobro"] [data-lab]');
  pg.clicar(lab.querySelector('.botao-verificar'));
  assert.match(lab.querySelector('.lab-estado').textContent, /Preparando o Python/);
  pg.clicar(lab.querySelector('.botao-parar'));
  await respirar();
  const itens = [...lab.querySelectorAll('.lista-testes > li')].map(i => i.textContent);
  assert.match(itens[0], /Você interrompeu a correção/);
  assert.match(itens[1], /^Não rodou Zero$/);
  assert.equal(pg.guardado('cdz:progresso'), null, 'parar não conta tentativa');

  WorkerFalso.responder = (w, msg) => w.falar({ tipo: 'falha', id: msg.id, mensagem: 'sem rede' });
  await pg.verificar(lab);
  assert.match(lab.querySelector('.lab-resultado').textContent, /Não foi possível carregar o Python/);
  assert.equal(pg.guardado('cdz:progresso'), null);

  WorkerFalso.zerar();
  t.mock.timers.enable({ apis: ['setTimeout'] });
  pg.clicar(lab.querySelector('.botao-verificar'));
  const w = WorkerFalso.atual;
  w.falar({ tipo: 'inicio', id: w.pedidos[0].id });
  w.falar({ tipo: 'teste', id: w.pedidos[0].id, indice: 0, resultado: saida('8') });
  w.falar({ tipo: 'inicio', id: w.pedidos[0].id });
  t.mock.timers.tick(8000);
  t.mock.timers.reset();
  await respirar();
  assert.match(lab.querySelector('.resumo-testes').textContent, /passou em 1 de 2/);
  assert.match(lab.querySelector('.lista-testes').textContent, /demorou demais/);
});

test('verificar com outro código rodando avisa e não corrige', async () => {
  const pg = await abrir(AULA);
  const executor = await pg.importar('executor.js');
  const lab = pg.$('[data-exercicio="erros-sao-normais.dobro"] [data-lab]');
  pg.clicar(pg.labs[0].querySelector('.botao-rodar'));
  await pg.verificar(lab);
  assert.match(lab.querySelector('.lab-estado').textContent, /Outro código está rodando/);
  assert.deepEqual(await executor.rodar({ codigo: '' }), { ocupado: true });
  assert.deepEqual(await executor.testar([{ codigo: '' }]), []);
  executor.parar();
  executor.parar();
  assert.equal(executor.ocupado(), false);
});

test('dados de exercício corrompidos ou bancada sem código não derrubam as outras', async t => {
  const erros = t.mock.method(console, 'error', () => {});
  const bloco = json =>
    `<section data-exercicio="a.b"><div data-lab="exercicio"><pre class="codigo">x</pre></div>${json === null ? '' : `<script type="application/json" class="dados-exercicio">${json}</script>`}</section>`;
  const pg =
    await abrir(`<html data-base=""><body>${[null, '{ruim', 'null', '{"id":1}', '{"id":"a.b","testes":{}}', '{"id":"a.b","testes":[]}'].map(bloco).join('')}
    <div data-lab="exercicio" id="solta"></div><div data-lab="exemplo" id="sem-pre"></div><div data-lab="livre" id="livre-sem-pre"></div><div data-lab="outra"></div>
    <section data-exercicio="a.c" id="quebra"><div data-lab="exercicio"></div><script class="dados-exercicio" type="application/json">{"id":"a.c","testes":[{"nome":"T"}]}</script></section>
    <section data-exercicio="a.d" id="certo"><div data-lab="exercicio"><pre class="codigo">x</pre><p data-estatica>pronta</p></div><script class="dados-exercicio" type="application/json">{"id":"a.d","testes":[{"nome":"T","saida":"8","arquivos":{"a.txt":"1","b.txt":"2"}}]}</script></section></body></html>`);
  assert.deepEqual(
    pg.$$('.botao-verificar').map(b => b.closest('section').id),
    ['quebra', 'certo'],
    'dados inválidos não viram bancada'
  );
  assert.equal(erros.mock.callCount(), 1);
  const lab = pg.$('#certo .lab-pronto');
  assert.match(lab.querySelector('.lab-arquivos').textContent, /já tem os arquivos a\.txt, b\.txt/);
  WorkerFalso.responder = pythonFalso({ teste: () => saida('8') });
  await pg.verificar(lab);
  assert.equal(pg.$('#certo .selo-feito').textContent, 'Resolvido', 'sem cabeçalho, o selo entra na própria seção');
  pg.clicar(lab.querySelector('.proximo-passo a'));
  WorkerFalso.responder = pythonFalso({ teste: () => saida('9') });
  await pg.verificar(lab);
  assert.match(lab.querySelector('.resumo-falhou').textContent, /0 de 1 teste/);
  assert.equal(lab.querySelector('[data-estatica]'), null, 'a saída pronta sai quando a correção começa');
  pg.digitar(lab.querySelector('.editor-texto'), 'y');
  pg.clicar(lab.querySelector('.botao-leve'));
  assert.deepEqual([lab.querySelector('.editor-texto').value, lab.querySelector('.entradas-texto').value], ['', '']);
});

test('exercício que não pode mostrar nada: o detalhe diz "(nada)" no esperado', async () => {
  const pg = await abrir(
    '<html><body><section data-exercicio="a.b"><div data-lab="exercicio"><pre class="codigo"></pre></div><script class="dados-exercicio" type="application/json">{"id":"a.b","inicial":"print(1)","testes":[{"nome":"T","saida":""}]}</script></section></body></html>'
  );
  WorkerFalso.responder = pythonFalso({ teste: () => saida('1') });
  await pg.verificar(pg.labs[0]);
  assert.match(pg.$('.teste-detalhe').textContent, /Esperado\(nada\)Seu programa mostrou1/);
});

// ---------- editor ----------
async function abrirEditor(op) {
  const pg = abrirPagina('<html><body></body></html>');
  const { criarEditor } = await pg.importar('editor.js');
  const ed = criarEditor(op);
  pg.document.body.append(ed.el);
  const posicionar = (a, b = a) => ed.area.setSelectionRange(a, b);
  return { pg, ed, posicionar };
}

test('editor: Tab recua até o próximo múltiplo de 4, bloco inteiro e Shift+Tab desfaz', async () => {
  const mudancas = [];
  const { pg, ed, posicionar } = await abrirEditor({ codigo: 'ab', aoMudar: v => mudancas.push(v) });
  posicionar(2);
  assert.equal(pg.tecla(ed.area, 'Tab').defaultPrevented, true);
  assert.equal(ed.valor, 'ab  ');
  assert.deepEqual(mudancas, ['ab  ']);
  ed.valor = 'a\nb\nc';
  posicionar(0, 3);
  pg.tecla(ed.area, 'Tab');
  assert.equal(ed.valor, '    a\n    b\nc');
  assert.deepEqual([ed.area.selectionStart, ed.area.selectionEnd], [0, 11]);
  pg.tecla(ed.area, 'Tab', { shiftKey: true });
  assert.equal(ed.valor, 'a\nb\nc');
  ed.valor = 'x\n\ty';
  posicionar(4);
  pg.tecla(ed.area, 'Tab', { shiftKey: true });
  assert.equal(ed.valor, 'x\ny');
  assert.equal(ed.el.querySelector('.editor-linhas').textContent, '1\n2\n');
});

test('editor: Tab no início do texto, com a primeira linha vazia, recua quatro espaços', async () => {
  const { pg, ed, posicionar } = await abrirEditor({ codigo: '\nx' });
  posicionar(0);
  pg.tecla(ed.area, 'Tab');
  assert.equal(ed.valor, '    \nx');
});

test('editor: Enter mantém o recuo e aprofunda depois de dois-pontos; Backspace apaga um nível', async () => {
  const { pg, ed, posicionar } = await abrirEditor({});
  assert.equal(ed.valor, '');
  ed.valor = '    if x:  # nota';
  posicionar(ed.valor.length);
  pg.tecla(ed.area, 'Enter');
  assert.equal(ed.valor, '    if x:  # nota\n        ');
  assert.equal(pg.tecla(ed.area, 'Backspace').defaultPrevented, true);
  assert.equal(ed.valor, '    if x:  # nota\n    ');
  ed.valor = 'x = 1';
  posicionar(5);
  pg.tecla(ed.area, 'Enter');
  assert.equal(ed.valor, 'x = 1\n');
  for (const [texto, posicao] of [
    ['     ', 5],
    ['abc', 3],
    ['a\n', 2],
  ]) {
    ed.valor = texto;
    posicionar(posicao);
    assert.equal(pg.tecla(ed.area, 'Backspace').defaultPrevented, false, JSON.stringify(texto));
  }
  posicionar(0, 1);
  assert.equal(pg.tecla(ed.area, 'Backspace').defaultPrevented, false);
  assert.equal(pg.tecla(ed.area, 'Enter', { shiftKey: true }).defaultPrevented, false);
  ed.valor = null;
  assert.equal(ed.valor, '');
});

test('editor: Esc e depois Tab deixam o foco sair; composição de acento não é interrompida', async () => {
  const { pg, ed } = await abrirEditor({ codigo: 'a' });
  pg.tecla(ed.area, 'Escape');
  assert.equal(pg.tecla(ed.area, 'Tab').defaultPrevented, false);
  assert.equal(pg.tecla(ed.area, 'Tab').defaultPrevented, true);
  assert.equal(pg.tecla(ed.area, 'Tab', { ctrlKey: true }).defaultPrevented, false);
  assert.equal(pg.tecla(ed.area, 'Enter', { isComposing: true }).defaultPrevented, false);
});

test('editor: usa execCommand quando existe, para manter o Ctrl+Z', async () => {
  const { pg, ed, posicionar } = await abrirEditor({ codigo: '        ' });
  const comandos = [];
  pg.document.execCommand = (...a) => {
    comandos.push(a);
    return true;
  };
  posicionar(8);
  pg.tecla(ed.area, 'Backspace');
  posicionar(0);
  pg.tecla(ed.area, 'Tab');
  assert.deepEqual(comandos, [['delete'], ['insertText', false, '    ']]);
  comandos.length = 0;
  ed.valor = '    ';
  posicionar(0);
  pg.tecla(ed.area, 'Tab', { shiftKey: true });
  assert.deepEqual(comandos, [['delete']]);
  ed.valor = '';
  posicionar(0);
  pg.tecla(ed.area, 'Tab', { shiftKey: true });
  assert.equal(comandos.length, 1, 'linha vazia não apaga nada');
});

test('editor: a marca da linha some ao digitar, ao rolar e quando a linha está fora da vista', async () => {
  const { pg, ed } = await abrirEditor({ codigo: 'a\nb\nc', minLinhas: 5, rotulo: 'Meu editor' });
  const marca = ed.el.querySelector('.editor-marca');
  assert.equal(ed.area.rows, 5);
  assert.equal(ed.area.getAttribute('aria-label'), 'Meu editor');
  Object.defineProperty(ed.area, 'clientHeight', { value: 60 });
  ed.area.style.lineHeight = '20px';
  ed.area.style.paddingTop = '10px';
  ed.marcarLinha(2);
  assert.deepEqual([marca.hidden, marca.style.top, marca.style.height], [false, '30px', '20px']);
  ed.area.dispatchEvent(new pg.window.Event('scroll'));
  assert.equal(marca.hidden, true);
  ed.marcarLinha(1);
  pg.digitar(ed.area, 'z');
  assert.equal(marca.hidden, true);
  for (const fora of [40, 0, 1.5, null]) {
    ed.marcarLinha(1);
    ed.marcarLinha(fora);
    assert.equal(marca.hidden, true, String(fora));
  }
});

// ---------- executor ----------
test('executor: ignora mensagens estranhas ou de execução antiga e repassa os eventos como texto', async () => {
  const pg = abrirPagina('<html><body></body></html>');
  const ex = await pg.importar('executor.js');
  const estados = [];
  const tirar = ex.aoMudarEstado(e => estados.push(e));
  const eventos = [];
  const promessa = ex.rodar({ codigo: 'x' }, { aoEvento: (t, s) => eventos.push([t, s]) });
  const w = WorkerFalso.atual;
  assert.match(w.url, /\/src\/js\/py-worker\.js$/);
  assert.deepEqual(w.op, { type: 'module' });
  assert.equal(w.pedidos[0].config.pyodide, 'https://rcjrpaulo.github.io/');
  w.falar(null);
  w.falar('texto');
  w.falar({ tipo: 'fim', id: 999, resultado: 'velho' });
  w.falar({ tipo: 'desconhecido', id: 1 });
  w.falar({ tipo: 'eventos', id: 1, eventos: 'não é lista' });
  w.falar({ tipo: 'eventos', id: 1, eventos: [['saida', 42]] });
  w.falar({ tipo: 'fim', id: 1, resultado: { saida: '42' } });
  assert.deepEqual(await promessa, { saida: '42' });
  assert.deepEqual(eventos, [['saida', '42']]);
  w.falar({ tipo: 'fim', id: 1, resultado: 'depois do fim' });
  assert.deepEqual(estados, ['carregando', 'livre']);
  tirar();
  const vistos = [];
  const testes = ex.testar([{}, {}], { aoTeste: (i, r) => vistos.push([i, r]) });
  w.falar({ tipo: 'teste', id: 2, indice: 0, resultado: { a: 1 } });
  w.onerror();
  const falha = { falha: true, mensagem: 'O Python não pôde ser carregado.' };
  assert.deepEqual(await testes, [{ a: 1 }, falha]);
  assert.deepEqual(vistos, [[0, { a: 1 }]]);
  assert.equal(estados.length, 2, 'ouvinte retirado não é mais chamado');
  w.onerror();
  const outra = ex.rodar({});
  WorkerFalso.atual.onerror();
  assert.deepEqual(await outra, falha);
});

test('executor: navegador sem Web Worker de módulo devolve falha em vez de travar', async () => {
  const pg = abrirPagina('<html><body></body></html>', {
    Worker: class {
      constructor() {
        throw new Error('sem suporte');
      }
    },
  });
  const ex = await pg.importar('executor.js');
  assert.equal((await ex.rodar({})).falha, true);
  const r = await ex.testar([{}, {}]);
  assert.equal(r[0].falha, true);
  assert.deepEqual(r[1], { naoRodou: true });
  assert.equal(ex.ocupado(), false);
});
