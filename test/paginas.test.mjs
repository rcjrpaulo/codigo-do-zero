// Telas que não rodam código: mapa do curso, início, aula, meu progresso, quiz, certificado e site.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirPagina, respirar, esperarAte, fetchDeJson } from './apoio/navegador.mjs';
import { construir, LIGADO } from './apoio/mini-site.mjs';
import { dataLocal } from '../src/js/nucleo/progresso.js';

const site = construir('paginas', { config: { pixChave: LIGADO.pixChave, ga4Id: LIGADO.ga4Id } });
assert.equal(site.codigo, 0, site.texto);
const MAPA = JSON.parse(site.ler(`assets/v-${/versão ([0-9a-f]{10})/.exec(site.texto)[1]}/dados/curso.json`));
const TODOS = ['erros-sao-normais.dobro', 'erros-sao-normais.funcao', 'segunda-aula.arquivo', 'segunda-aula.ultimo'];
const HOJE = dataLocal();
const dia = n => {
  const d = new Date();
  d.setHours(12);
  d.setDate(d.getDate() + n);
  return dataLocal(d);
};
const progresso = (ids, extra = {}) => ({
  'cdz:progresso': JSON.stringify({
    v: 1,
    exercicios: Object.fromEntries(ids.map(id => [id, { ok: true, t: 1, em: '2026-12-29' }])),
    dias: [],
    ...extra,
  }),
});

async function abrir(caminho, modulo, { fetch = fetchDeJson(MAPA), iniciar = m => m.iniciar(), ...op } = {}) {
  const pg = abrirPagina(caminho.startsWith('<') ? caminho : site.pagina(caminho), { fetch, ...op });
  await iniciar(await pg.importar(modulo));
  await respirar();
  return pg;
}
const texto = (pg, s) => pg.$(s).textContent;

// ---------- trilha ----------
test('mapa do curso: sem progresso convida a começar; com progresso mostra o estado de cada aula', async () => {
  const novo = await abrir('python', 'trilha.js');
  assert.equal(texto(novo, '[data-mapa="percentual"]'), '');
  assert.match(texto(novo, '[data-mapa="frase"]'), /guardado neste aparelho/);
  assert.equal(texto(novo, '[data-mapa="continuar"]'), 'Começar pela primeira aula');

  const pg = await abrir('python', 'trilha.js', { guardado: progresso(TODOS.slice(0, 3), { dias: [dia(-1), HOJE] }) });
  assert.ok(pg.$('[data-aula="erros-sao-normais"]').classList.contains('concluida'));
  assert.equal(texto(pg, '[data-aula="segunda-aula"] [data-estado]'), '1 de 2');
  assert.ok(pg.$('[data-aula="segunda-aula"]').classList.contains('iniciada'));
  assert.equal(pg.$('[data-mapa="barra"]').value, 75);
  assert.equal(
    texto(pg, '[data-mapa="frase"]'),
    '1 aula concluída de 2 e 3 exercícios resolvidos de 4. Sequência: 2 dias seguidos.'
  );
  assert.equal(pg.$('[data-mapa="continuar"]').getAttribute('href'), '/codigo-do-zero/python/segunda-aula/');

  const fim = await abrir('python', 'trilha.js', { guardado: progresso(TODOS, { dias: [dia(-2), dia(-1)] }) });
  assert.match(
    texto(fim, '[data-mapa="frase"]'),
    /2 aulas concluídas.*2 dias seguidos \(estude hoje para não perder\)/
  );
  assert.equal(fim.$('[data-mapa="continuar"]').getAttribute('href'), '/codigo-do-zero/certificado/');
});

test('mapa do curso: atualiza quando o progresso muda nesta aba ou em outra, e ignora outros sites', async () => {
  const pg = await abrir('python', 'trilha.js');
  const mudarPorFora = async chave => {
    pg.window.dispatchEvent(new pg.window.StorageEvent('storage', { key: chave }));
    await respirar();
  };
  pg.window.localStorage.setItem('cdz:progresso', progresso(TODOS.slice(0, 1))['cdz:progresso']);
  await mudarPorFora('outro-site:x');
  assert.equal(texto(pg, '[data-mapa="percentual"]'), '');
  await mudarPorFora('cdz:progresso');
  assert.equal(texto(pg, '[data-mapa="percentual"]'), '25%');
  pg.window.localStorage.clear();
  await mudarPorFora(null);
  assert.equal(texto(pg, '[data-mapa="percentual"]'), '');
});

test('início: quem já começou recebe "Continuar"; quem terminou, o certificado', async () => {
  const caminho = '.';
  const novo = await abrir(caminho, 'trilha.js');
  assert.equal(texto(novo, '[data-continuar-href]'), 'Começar a primeira aula');
  assert.equal(novo.$('[data-continuar-aviso]').hidden, true);
  const meio = await abrir(caminho, 'trilha.js', { guardado: progresso(TODOS.slice(0, 2), { dias: [HOJE] }) });
  assert.equal(meio.$('[data-continuar-href]').getAttribute('href'), '/codigo-do-zero/python/segunda-aula/');
  assert.equal(
    texto(meio, '[data-continuar-aviso]'),
    'Próxima aula: Segunda aula. 50% do curso feito. Você já estudou hoje.'
  );
  const fim = await abrir(caminho, 'trilha.js', { guardado: progresso(TODOS) });
  assert.equal(texto(fim, '[data-continuar-href]'), 'Gerar meu certificado');
  assert.equal(texto(fim, '[data-continuar-aviso]'), 'Você concluiu todas as aulas publicadas. 100% do curso feito.');
});

test('aula: registra a visita e mostra se está começada, concluída ou se o curso acabou', async () => {
  const novo = await abrir('python/erros-sao-normais', 'trilha.js');
  assert.equal(novo.guardado('cdz:progresso').ultima, 'erros-sao-normais');
  assert.match(texto(novo, '[data-aula-frase]'), /Resolva os exercícios/);
  assert.equal(novo.$('[data-aula-estado]').hidden, true);
  const casos = [
    [TODOS.slice(0, 1), /resolveu 1 de 2 exercícios/, true],
    [TODOS.slice(0, 2), /Pode seguir para a próxima/, false],
    [TODOS, /certificado está liberado/, false],
  ];
  for (const [ids, frase, escondido] of casos) {
    const pg = await abrir('python/erros-sao-normais', 'trilha.js', { guardado: progresso(ids) });
    assert.match(texto(pg, '[data-aula-frase]'), frase);
    assert.equal(pg.$('[data-aula-estado]').hidden, escondido);
  }
});

test('exercícios extras: lista e página mostram "resolvido"', async () => {
  const lista = await abrir('exercicios-de-python-resolvidos', 'trilha.js', {
    guardado: progresso(['extra.facil-extra']),
  });
  assert.equal(texto(lista, '[data-extra="extra.facil-extra"] [data-estado]'), 'resolvido');
  assert.equal(texto(lista, '[data-extra="extra.dobro-extra"] [data-estado]'), '');
  const pagina = await abrir('exercicios-de-python-resolvidos/facil-extra', 'trilha.js', {
    guardado: progresso(['extra.facil-extra']),
  });
  assert.equal(pagina.$('[data-extra-estado]').hidden, false);
});

test('trilha: página parcial ou sem o mapa do curso não quebra', async () => {
  const semMapa = await abrir('python', 'trilha.js', {
    fetch: async () => {
      throw new Error('sem rede');
    },
    guardado: progresso(TODOS),
  });
  assert.equal(texto(semMapa, '[data-mapa="percentual"]'), '');
  const parcial = await abrir(
    '<html><body><div data-pagina-mapa><li data-aula="segunda-aula"></li></div><article data-aula="aula-que-saiu"></article><a data-continuar-href>x</a><li data-extra="extra.x"></li></body></html>',
    'trilha.js',
    { guardado: progresso(TODOS.slice(2)) }
  );
  assert.ok(parcial.$('[data-pagina-mapa] li').classList.contains('concluida'));
  assert.equal(parcial.$('[data-continuar-href]').getAttribute('href'), '/python/erros-sao-normais/');
  const soArtigo = await abrir('<html><body><article data-aula="segunda-aula"></article></body></html>', 'trilha.js');
  assert.equal(soArtigo.guardado('cdz:progresso').ultima, 'segunda-aula');
});

// ---------- mapa ----------
test('curso.json: formato estranho é recusado e campos ruins ganham valor padrão', async () => {
  const carregar = async (dados, ok) => {
    const pg = abrirPagina('<html></html>', { fetch: fetchDeJson(dados, ok) });
    return (await pg.importar('mapa.js')).carregarMapa();
  };
  assert.equal(await carregar(MAPA, false), null);
  const aula = { slug: 'a', titulo: 'A' };
  for (const ruim of [
    null,
    'texto',
    {},
    { modulos: [null] },
    { modulos: [{ id: 1, titulo: 'x', aulas: [] }] },
    { modulos: [{ id: 'm', titulo: 2, aulas: [] }] },
    { modulos: [{ id: 'm', titulo: 'M' }] },
    { modulos: [{ id: 'm', titulo: 'M', aulas: [null] }] },
    { modulos: [{ id: 'm', titulo: 'M', aulas: [{ slug: 'a' }] }] },
  ]) {
    assert.equal(await carregar(ruim), null, JSON.stringify(ruim));
  }
  assert.deepEqual(
    await carregar({
      modulos: [
        {
          id: 'm',
          titulo: 'M',
          aulas: [
            { ...aula, minutos: 'x', publicada: 'sim' },
            { ...aula, minutos: 5, publicada: true, exercicios: ['a.b', 3] },
          ],
        },
      ],
      extras: ['extra.a', null],
    }),
    {
      curso: 'Python do Zero',
      extras: ['extra.a'],
      modulos: [
        {
          id: 'm',
          titulo: 'M',
          aulas: [
            { ...aula, minutos: 0, publicada: false, exercicios: [] },
            { ...aula, minutos: 5, publicada: true, exercicios: ['a.b'] },
          ],
        },
      ],
    }
  );
  let pedidos = 0;
  const pg = abrirPagina('<html data-ativos="/base/"></html>', {
    fetch: async url => {
      pedidos += 1;
      assert.equal(url, '/base/dados/curso.json');
      return fetchDeJson({ modulos: [] })();
    },
  });
  const { carregarMapa } = await pg.importar('mapa.js');
  assert.deepEqual((await Promise.all([carregarMapa(), carregarMapa()]))[0].extras, []);
  assert.equal(pedidos, 1, 'o mapa é baixado uma vez só');
});

// ---------- meu progresso ----------
const iniciarDados = m => {
  m.iniciarApagar();
  m.iniciarProgresso();
};
const abrirProgresso = op => abrir('progresso', 'dados.js', { iniciar: iniciarDados, ...op });

test('meu progresso: números, frase e botão mudam conforme o aluno avança', async () => {
  const casos = [
    [{}, '0%', /ainda não resolveu nenhum/, 'Começar pela primeira aula', /Há 4 esperando/],
    [progresso(TODOS.slice(0, 1), { dias: [HOJE] }), '25%', /já estudou hoje/, 'Continuar de onde parei', /Há 4/],
    [
      progresso(TODOS.slice(0, 1), { dias: [dia(-1)] }),
      '25%',
      /manter a sua sequência/,
      'Continuar de onde parei',
      /Há 4/,
    ],
    [
      progresso(TODOS.slice(0, 1), { dias: [dia(-9)] }),
      '25%',
      /Bom ter você de volta/,
      'Continuar de onde parei',
      /Há 4/,
    ],
    [
      progresso([...TODOS, 'extra.facil-extra']),
      '100%',
      /certificado está liberado/,
      'Gerar meu certificado',
      /resolveu 1 de 4 exercícios extras/,
    ],
  ];
  for (const [guardado, pct, frase, botao, extras] of casos) {
    const pg = await abrirProgresso({ guardado });
    assert.equal(texto(pg, '[data-p="percentual"]'), pct);
    assert.match(texto(pg, '[data-p="frase"]'), frase);
    assert.equal(texto(pg, '[data-p="continuar"]'), botao);
    assert.match(texto(pg, '[data-p="extras"]'), extras);
  }
});

test('meu progresso: exporta um arquivo com progresso e rascunhos', async t => {
  const pg = await abrirProgresso({
    guardado: { ...progresso(TODOS.slice(0, 1)), 'cdz:rascunho:livre.editor': 'print(1)' },
  });
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const revogadas = [];
  URL.revokeObjectURL = u => revogadas.push(u);
  pg.clicar('[data-exportar]');
  t.mock.timers.tick(5000);
  t.mock.timers.reset();
  assert.deepEqual(revogadas, ['blob:teste']);
  assert.match(pg.baixados[0].nome, /^codigo-do-zero-progresso-\d{4}-\d{2}-\d{2}\.json$/);
  const dados = JSON.parse(await pg.baixados[0].blob.text());
  assert.equal(dados.progresso.exercicios['erros-sao-normais.dobro'].ok, true);
  assert.deepEqual(dados.rascunhos, { 'livre.editor': 'print(1)' });
  assert.equal(pg.$('a[download]'), null, 'o link temporário sai da página');
});

test('meu progresso: importa somando ao que já existe, sem trocar rascunho local', async () => {
  const pg = await abrirProgresso({ guardado: { ...progresso(TODOS.slice(0, 1)), 'cdz:rascunho:a.local': 'meu' } });
  const importar = async arquivo => {
    const entrada = pg.$('[data-importar]');
    Object.defineProperty(entrada, 'files', { value: arquivo ? [arquivo] : [], configurable: true });
    entrada.dispatchEvent(new pg.window.Event('change'));
    await respirar(2);
    return texto(pg, '[data-status-arquivo]');
  };
  const arquivo = dados => ({
    size: 10,
    text: async () => (typeof dados === 'string' ? dados : JSON.stringify(dados)),
  });
  const item = { ok: true, t: 1, em: '2026-12-01' };
  assert.equal(await importar(null), '');
  assert.match(await importar({ size: 5e6 }), /grande demais/);
  assert.match(
    await importar({
      size: 1,
      text: async () => {
        throw new Error('lido');
      },
    }),
    /Não foi possível ler/
  );
  assert.match(
    await importar(arquivo('<script>alert(1)</script>')),
    /Importação recusada: O arquivo não está no formato/
  );
  assert.equal(
    await importar(
      arquivo({
        app: 'codigo-do-zero',
        progresso: { v: 1, exercicios: { 'segunda-aula.ultimo': item, '<img src=x>': item } },
        rascunhos: { 'a.local': 'do arquivo', 'b.novo': 'x' },
      })
    ),
    'Importação concluída: 1 exercício no arquivo e 1 rascunho. 1 item inválido foi ignorado.'
  );
  assert.equal(pg.window.localStorage.getItem('cdz:rascunho:a.local'), 'meu');
  assert.equal(pg.window.localStorage.getItem('cdz:rascunho:b.novo'), 'x');
  assert.equal(texto(pg, '[data-p="percentual"]'), '50%', 'a tela atualiza sozinha');
  assert.equal(
    await importar(
      arquivo({
        app: 'codigo-do-zero',
        progresso: { v: 1, exercicios: { 'c.um': item, 'c.dois': item, x: 1, y: 2 } },
        rascunhos: { 'c.a': '1', 'c.b': '2' },
      })
    ),
    'Importação concluída: 2 exercícios no arquivo e 2 rascunhos. 2 itens inválidos foram ignorados.'
  );
  assert.equal(
    await importar(arquivo({ app: 'codigo-do-zero', progresso: { v: 1 } })),
    'Importação concluída: 0 exercícios no arquivo.'
  );
});

test('apagar meus dados: pede confirmação, cancela, apaga só o que é do site e avisa quando não há nada', async () => {
  const pg = await abrirProgresso({ guardado: { ...progresso(TODOS), 'outro-site:x': '1' } });
  pg.clicar('[data-apagar]');
  assert.equal(pg.$('[data-confirmar]').hidden, false);
  assert.equal(pg.document.activeElement, pg.$('[data-apagar-nao]'));
  pg.clicar('[data-apagar-nao]');
  assert.equal(pg.$('[data-confirmar]').hidden, true);
  assert.ok(pg.guardado('cdz:progresso'));
  pg.clicar('[data-apagar]');
  pg.clicar('[data-apagar-sim]');
  await respirar();
  assert.match(texto(pg, '[data-apagar-status]'), /foi apagado/);
  assert.deepEqual(Object.keys(pg.window.localStorage), ['outro-site:x']);
  assert.equal(texto(pg, '[data-p="percentual"]'), '0%');
  pg.clicar('[data-apagar-sim]');
  assert.match(texto(pg, '[data-apagar-status]'), /Não havia nada guardado/);
});

test('meu progresso: sem mapa do curso ou em página sem o painel, nada quebra', async () => {
  const semRede = await abrirProgresso({ fetch: fetchDeJson(null, false), guardado: progresso(TODOS) });
  assert.notEqual(texto(semRede, '[data-p="percentual"]'), '100%');
  const outra = await abrir('privacidade', 'dados.js', { iniciar: iniciarDados });
  assert.equal(outra.$('[data-pagina-progresso]'), null);
  outra.clicar('[data-apagar]');
  assert.equal(
    outra.$('[data-confirmar]').hidden,
    false,
    'o botão de apagar funciona também na Política de Privacidade'
  );
  const parcial = await abrir(
    '<html><body><div data-pagina-progresso><p data-status-arquivo></p><button data-exportar></button><input data-importar></div></body></html>',
    'dados.js',
    { iniciar: iniciarDados }
  );
  assert.equal(parcial.document.body.textContent, '');
});

// ---------- quiz ----------
test('quiz: exige escolha, explica o acerto, permite tentar de novo e grava quando acerta todas', async () => {
  const pg = await abrir('python/erros-sao-normais', 'quiz.js');
  const [p1, p2] = pg.$$('.quiz-pergunta');
  const responder = (p, valor) => {
    if (valor !== null) p.querySelector(`input[value="${valor}"]`).checked = true;
    p.querySelector('button').click();
    return p.querySelector('.quiz-retorno').textContent;
  };
  const resposta = p1.querySelector('.quiz-resposta');
  assert.equal(resposta.hidden, true);
  assert.equal(responder(p1, null), 'Escolha uma das opções.');
  assert.match(responder(p1, 0), /Ainda não/);
  assert.ok(p1.classList.contains('errada'));
  assert.equal(texto(pg, '.quiz-resumo'), '0 de 2 certas.');
  assert.equal(responder(p1, 1), 'Certo!');
  assert.deepEqual([resposta.hidden, resposta.open], [false, true]);
  assert.equal(texto(pg, '.quiz-resumo'), '1 de 2 certas.');
  responder(p1, 0);
  assert.equal(resposta.hidden, true);
  responder(p1, 1);
  responder(p2, 0);
  assert.match(texto(pg, '.quiz-resumo'), /Quiz concluído/);
  assert.equal(pg.guardado('cdz:progresso').quizzes['erros-sao-normais'], HOJE);
});

test('quiz sem o bloco de explicação continua funcionando', async () => {
  const pg = await abrir(
    '<html><body><section data-quiz="a"><div class="quiz-pergunta" data-certa="1"><input type="radio" value="0" checked><input type="radio" value="1"><p class="quiz-retorno" hidden></p></div></section></body></html>',
    'quiz.js'
  );
  pg.clicar('button');
  assert.ok(pg.$('.quiz-pergunta').classList.contains('errada'));
  pg.$('input[value="0"]').checked = false;
  pg.$('input[value="1"]').checked = true;
  pg.clicar('button');
  assert.ok(pg.$('.quiz-pergunta').classList.contains('certa'));
});

// ---------- certificado ----------
const enviar = (pg, nome) => {
  pg.$('#cert-nome').value = nome;
  pg.$('[data-cert="form"]').dispatchEvent(new pg.window.Event('submit', { cancelable: true }));
};

test('certificado: só libera com o curso completo', async () => {
  const pg = await abrir('certificado', 'certificado.js', { guardado: progresso(TODOS.slice(0, 1)) });
  assert.equal(texto(pg, '[data-cert="estado"]'), 'Você concluiu 0 de 2 aulas (1 de 4 exercícios).');
  assert.equal(pg.$('[data-cert="form"]').hidden, true);
  enviar(pg, 'Maria');
  assert.equal(pg.canvas, null, 'formulário forçado não gera certificado');
  pg.clicar('[data-cert="baixar"]');
  assert.equal(pg.baixados.length, 0);
  pg.window.localStorage.setItem('cdz:progresso', progresso(TODOS)['cdz:progresso']);
  pg.document.dispatchEvent(new pg.window.CustomEvent('cdz:progresso'));
  assert.equal(pg.$('[data-cert="form"]').hidden, false);
});

test('certificado: nome entra só como texto, com data e carga horária do que foi feito', async t => {
  const pg = await abrir('certificado', 'certificado.js', { guardado: progresso(TODOS) });
  enviar(pg, ' M ');
  assert.match(texto(pg, '[data-cert="estado"]'), /Digite o nome/);
  assert.equal(pg.canvas, null);
  enviar(pg, '<b>Maria</b>   da Silva');
  const desenhado = pg.canvas.textos.map(x => x.texto);
  assert.ok(desenhado.includes('b Maria /b da Silva'), desenhado.join('|'));
  assert.ok(desenhado.includes('Carga horária estimada: 1 hora'));
  assert.ok(desenhado.includes('Concluído em 29 de dezembro de 2026'));
  assert.ok(desenhado.includes('rcjrpaulo.github.io/codigo-do-zero/python/'));
  assert.equal(pg.$('[data-cert="resultado"]').hidden, false);
  assert.match(pg.$('[data-cert="imagem"]').alt, /em nome de b Maria \/b da Silva/);
  assert.equal(pg.window.localStorage.getItem('cdz:nome'), 'b Maria /b da Silva');
  t.mock.timers.enable({ apis: ['setTimeout'] });
  pg.clicar('[data-cert="baixar"]');
  t.mock.timers.tick(5000);
  t.mock.timers.reset();
  assert.equal(pg.baixados[0].nome, 'certificado-python-do-zero.png');
  assert.equal(await pg.baixados[0].blob.text(), 'imagem de teste');
  pg.clicar('[data-cert="imprimir"]');
  assert.equal(pg.impressoes, 1);
  enviar(pg, ' M ');
  pg.clicar('[data-cert="baixar"]');
  assert.equal(pg.baixados.length, 2, 'um nome recusado não apaga o certificado já gerado');
});

test('certificado: nome comprido diminui a letra; mais de uma hora vai no plural; sem data usa hoje', async () => {
  const pg = await abrir('certificado', 'certificado.js', {
    fetch: fetchDeJson({
      ...MAPA,
      modulos: MAPA.modulos.map(m => ({ ...m, aulas: m.aulas.map(a => ({ ...a, minutos: 90 })) })),
    }),
    guardado: {
      'cdz:nome': 'Ana',
      'cdz:progresso': JSON.stringify({
        v: 1,
        exercicios: Object.fromEntries(TODOS.map(id => [id, { ok: true, t: 1, em: null }])),
      }),
    },
  });
  const { dataPorExtenso } = await pg.importar('certificado.js');
  assert.equal(pg.$('#cert-nome').value, 'Ana', 'lembra o nome');
  enviar(pg, 'W'.repeat(60));
  const nome = pg.canvas.textos.find(x => x.texto.startsWith('WWW'));
  const tamanho = Number(/(\d+)px/.exec(nome.fonte)[1]);
  assert.ok(tamanho < 84 && tamanho >= 36, nome.fonte);
  assert.ok(pg.canvas.textos.some(x => x.texto === 'Carga horária estimada: 3 horas'));
  assert.ok(pg.canvas.textos.some(x => x.texto === `Concluído em ${dataPorExtenso(HOJE)}`));
});

test('certificado: compartilha só o link do curso e tem plano B sem share nem área de transferência', async () => {
  const pg = await abrir('certificado', 'certificado.js', {
    guardado: { ...progresso(TODOS), 'cdz:nome': 'Maria Secreta' },
  });
  const compartilhar = async () => {
    pg.clicar('[data-cert="compartilhar"]');
    await respirar();
    return texto(pg, '[data-cert="status"]');
  };
  const nav = (nome, valor) => Object.defineProperty(pg.window.navigator, nome, { value: valor, configurable: true });
  assert.equal(await compartilhar(), 'Copie o link do curso: https://rcjrpaulo.github.io/codigo-do-zero/python/');
  const copiados = [];
  nav('clipboard', {
    writeText: async t => {
      copiados.push(t);
    },
  });
  assert.match(await compartilhar(), /copiados/);
  assert.equal(
    copiados[0],
    'Concluí o curso gratuito Python do Zero, do Código do Zero. https://rcjrpaulo.github.io/codigo-do-zero/python/'
  );
  const enviados = [];
  nav('share', async d => {
    enviados.push(d);
  });
  assert.equal(await compartilhar(), '');
  assert.ok(!JSON.stringify(enviados).includes('Maria'), 'o nome não vai no compartilhamento');
  nav('share', async () => {
    throw Object.assign(new Error('x'), { name: 'AbortError' });
  });
  await compartilhar();
  assert.equal(copiados.length, 1, 'cancelar não copia nada');
  nav('share', async () => {
    throw new Error('falhou');
  });
  await compartilhar();
  assert.equal(copiados.length, 2);
});

test('certificado: sem o mapa do curso avisa; em outra página não faz nada; sem dados na página usa o endereço', async () => {
  const semMapa = await abrir('certificado', 'certificado.js', { fetch: fetchDeJson(null, false) });
  assert.match(texto(semMapa, '[data-cert="estado"]'), /Recarregue a página/);
  const outra = await abrir('sobre', 'certificado.js');
  assert.equal(outra.canvas, null);
  const html = site
    .pagina('certificado')
    .replace(/ data-url-curso="[^"]*"/, '')
    .replace(/ data-marca="[^"]*"/, '')
    .replace(/data-base="[^"]*"/, '');
  const pg = await abrir(html, 'certificado.js');
  pg.clicar('[data-cert="compartilhar"]');
  await respirar();
  assert.equal(texto(pg, '[data-cert="status"]'), 'Copie o link do curso: https://rcjrpaulo.github.io/python/');
});

// ---------- site.js ----------
const abrirSite = (html, op) => abrir(html, 'site.js', { iniciar: () => {}, ...op });

test('site.js carrega em cada página só as partes que ela usa', async () => {
  const aula = await abrirSite('python/erros-sao-normais');
  await esperarAte(
    () => aula.$('.lab-pronto') && aula.$('.quiz-resumo') && aula.window.localStorage.length,
    'a aula ficar pronta'
  );
  assert.ok(aula.document.documentElement.classList.contains('js'));
  assert.equal(aula.scriptsExternos().length, 0);
  const progressoPg = await abrirSite('progresso', { guardado: progresso(TODOS) });
  await esperarAte(() => texto(progressoPg, '[data-p="percentual"]') === '100%', 'o progresso');
  const cert = await abrirSite('certificado');
  await esperarAte(() => /Você concluiu 0/.test(texto(cert, '[data-cert="estado"]')), 'o certificado');
  const anuncios = await abrirSite('<html data-ga="G-ABCDE12345"><body></body></html>');
  await esperarAte(() => anuncios.$('.consentimento'), 'o aviso de privacidade');
  assert.deepEqual(anuncios.scriptsExternos(), []);
});

test('site.js: falha em uma parte vai para o console e não derruba o resto', async t => {
  const erros = t.mock.method(console, 'error', () => {});
  await abrirSite('<html><body><div data-apagar-dados></div></body></html>');
  await esperarAte(() => erros.mock.callCount() > 0, 'o erro no console');
  assert.match(String(erros.mock.calls[0].arguments[0]), /TypeError/);
});

test('site.js: botão de copiar a chave Pix, com aviso quando o navegador não deixa', async () => {
  const pg = await abrirSite('sobre');
  pg.clicar('[data-copiar]');
  await respirar();
  assert.equal(texto(pg, '.copiado'), 'Selecione e copie a chave manualmente.');
  const copiados = [];
  Object.defineProperty(pg.window.navigator, 'clipboard', { value: { writeText: async x => copiados.push(x) } });
  pg.clicar('[data-copiar]');
  await respirar();
  assert.deepEqual([copiados, texto(pg, '.copiado')], [[LIGADO.pixChave], 'Copiado.']);
  const solto = await abrirSite(
    '<html><body><p><button data-copiar="#nada">a</button></p><p><button data-copiar="#x" id="b">b</button></p><i id="x">1</i></body></html>'
  );
  Object.defineProperty(solto.window.navigator, 'clipboard', {
    value: {
      writeText: async x => {
        copiados.push(x);
        if (copiados.length > 2) throw new Error('negado');
      },
    },
  });
  solto.clicar('[data-copiar="#nada"]');
  await respirar();
  assert.equal(copiados.length, 1);
  solto.clicar('#b');
  solto.clicar('#b');
  await respirar();
  assert.equal(copiados.length, 3);
});

test('site.js: tabela só recebe foco por teclado quando rola de verdade', async () => {
  const html = '<html><body><div class="tabela-rolavel" tabindex="0"></div></body></html>';
  assert.equal((await abrirSite(html)).$('.tabela-rolavel').hasAttribute('tabindex'), false);
  const pg = abrirPagina(html);
  Object.defineProperty(pg.$('.tabela-rolavel'), 'scrollWidth', { value: 500 });
  await pg.importar('site.js');
  assert.equal(pg.$('.tabela-rolavel').getAttribute('tabindex'), '0');
});
