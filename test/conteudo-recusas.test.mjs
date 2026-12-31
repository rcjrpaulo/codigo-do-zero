// Cada regra de formato do conteúdo tem de recusar o erro com arquivo e motivo claros (quem escreve aulas depende disso).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gravarConteudo, miniConteudo } from './apoio/mini-site.mjs';

process.env.CONTEUDO = gravarConteudo('recusas');
const { lerCorpo, carregarTudo, carregarGlossario } = await import('../scripts/lib/conteudo.mjs');
const { ErroDeConteudo } = await import('../scripts/lib/frontmatter.mjs');

const recusa = (corpo, motivo) =>
  assert.throws(
    () => lerCorpo(corpo, 'x.md'),
    e => e instanceof ErroDeConteudo && e.message.startsWith('x.md') && motivo.test(e.message),
    `deveria recusar com ${motivo}:\n${corpo}`
  );
const python = '```python\nx = 1\n```';

test('quiz: recusa formato errado e junta explicação em mais de uma linha', () => {
  const quiz = linhas => `:::quiz\n${linhas}\n:::fim`;
  recusa(quiz(python), /não aceita bloco de código/);
  recusa(quiz('?sem espaço'), /linha de quiz inválida/);
  recusa(quiz('- opção antes'), /precisa começar com uma linha "\? pergunta"/);
  recusa(quiz('? P\n+ a\n+ b\n= x'), /exatamente uma resposta certa/);
  recusa(quiz('? P\n* a'), /linha de quiz inválida: "\* a"/);
  recusa(quiz('? P\n+ a\n= x'), /2 a 5 opções/);
  recusa(quiz('? P\n- a\n- b\n= x'), /não tem resposta certa/);
  recusa(quiz('? P\n+ a\n- b'), /não tem explicação/);
  recusa(':::quiz\n:::fim', /quiz vazio/);
  assert.equal(lerCorpo(quiz('? P\n+ a\n- b\n= um\n= dois'), 'x.md')[0].perguntas[0].explicacao, 'um dois');
});

test('FAQ: recusa formato errado e junta respostas de várias linhas', () => {
  const faq = linhas => `:::faq\n${linhas}\n:::fim`;
  recusa(faq(python), /FAQ não aceita/);
  recusa(faq('R: resposta solta'), /precisa começar com uma linha "P: pergunta"/);
  recusa(faq('P: Só pergunta?'), /pergunta ou resposta vazia/);
  recusa(':::faq\n:::fim', /FAQ vazia/);
  assert.deepEqual(lerCorpo(faq('P: A?\nR: um\ndois'), 'x.md')[0].itens, [{ pergunta: 'A?', resposta: 'um dois' }]);
});

const exercicio = ({
  topo = 'titulo: T\n\nFaça.',
  inicial = '',
  dicas = ':::dica\nUm.\n:::dica\nDois.',
  solucao = `:::solucao\n${python}\nPorque sim.`,
  teste = ':::teste\n```saida\n1\n```',
} = {}) => `:::exercicio ex\n${topo}\n${inicial}\n${dicas}\n${solucao}\n${teste}\n:::fim`;

test('exercício: cada parte obrigatória tem a sua mensagem; teste sem nome é numerado', () => {
  const [ex] = lerCorpo(exercicio({ topo: '\n\ntitulo: "Com aspas"\nFaça.' }), 'x.md');
  assert.deepEqual([ex.titulo, ex.testes[0].nome], ['Com aspas', 'Teste 1']);
  recusa(exercicio({ topo: '' }), /falta "titulo/);
  recusa(exercicio({ topo: python }), /falta "titulo/);
  recusa(exercicio({ topo: 'titulo: T' }), /falta o enunciado/);
  recusa(exercicio({ inicial: ':::inicial\nsem código' }), /:::inicial precisa de exatamente um bloco/);
  recusa(exercicio({ dicas: ':::dica\n\n:::dica\nDois.' }), /:::dica vazia/);
  recusa(exercicio({ solucao: ':::solucao\nsó texto' }), /:::solucao precisa de um bloco/);
  recusa(exercicio({ solucao: ':::solucao\n```python\n\n```\nTexto.' }), /solução vazia/);
  recusa(exercicio({ solucao: `:::solucao\n${python}\nA.\n:::solucao\n${python}\nB.` }), /mais de uma :::solucao/);
  recusa(':::exercicio ex\n:::quiz\n:::fim', /inesperada dentro de :::exercicio aberto na linha 1/);
  recusa('```python\nx', /nunca fechado/);
});

test('teste de exercício: opções e blocos fora do formato', () => {
  const teste = corpo => exercicio({ teste: `:::teste T\n${corpo}` });
  recusa(teste('frase solta'), /linha inesperada dentro de :::teste/);
  recusa(teste('modo: parecido'), /"exata" ou "contem"/);
  recusa(teste('semente: abc'), /semente precisa ser um número/);
  recusa(teste('```arquivo ../fora.txt\nx\n```'), /nome de arquivo inválido/);
  recusa(teste('```inventado\nx\n```'), /bloco desconhecido/);
  recusa(teste('```chamada\nf()\n```'), /precisa também de ```esperado/);
  assert.deepEqual(lerCorpo(teste('```entrada\n```\n```saida\n1\n```'), 'x.md')[0].testes[0].entrada, []);
});

const mini = miniConteudo();
const AULA = 'cursos/python/aulas/erros-sao-normais.md';
const CURSO = 'cursos/python/curso.json';
const comTroca = (trocas, motivo) => {
  gravarConteudo('recusas', trocas);
  assert.throws(carregarTudo, motivo);
};
const curso = mudar => {
  const c = JSON.parse(mini[CURSO]);
  mudar(c);
  return { [CURSO]: JSON.stringify(c) };
};

test('curso.json: campos, ids, aulas repetidas, que faltam ou que sobram', () => {
  comTroca({ [CURSO]: '{ruim' }, /curso\.json.*JSON inválido/s);
  comTroca(
    curso(c => {
      delete c.descricao;
    }),
    /falta "descricao"/
  );
  comTroca(
    curso(c => {
      delete c.modulos[0].id;
    }),
    /módulo 1: id inválido/
  );
  comTroca(
    curso(c => {
      c.modulos[1].aulas = [];
    }),
    /faltam titulo, descricao ou aulas/
  );
  comTroca(
    curso(c => {
      c.modulos[1].aulas = ['segunda-aula'];
    }),
    /aparece mais de uma vez/
  );
  comTroca(
    curso(c => {
      c.modulos[1].aulas = ['nao-existe'];
    }),
    /não existe conteudo/
  );
  comTroca(
    curso(c => {
      c.modulos.pop();
    }),
    /não está listada em curso\.json/
  );
});

test('aula: quantidade de exercícios, quiz, exemplo, começo com explicação e esqueleto com plano', () => {
  const aula = mudar => ({ [AULA]: mudar(mini[AULA]) });
  const [frente] = /^---[\s\S]*?\n---\n/.exec(mini[AULA]);
  const ex = id => exercicio().replace(':::exercicio ex', `:::exercicio ${id}`);
  const quiz = n => `:::quiz\n${'? P\n+ a\n- b\n= x\n'.repeat(n)}:::fim`;
  const montar = (...partes) => ({ [AULA]: `${frente}\n${partes.join('\n\n')}\n` });
  comTroca(
    aula(t => t.replace(':::exercicio funcao', ':::exercicio dobro')),
    /id de exercício repetido: "dobro"/
  );
  comTroca(montar('Texto.', python, ex('um'), quiz(2)), /2 a 6 exercícios \(tem 1\)/);
  comTroca(montar('Texto.', python, ex('um'), ex('dois')), /exatamente um :::quiz/);
  comTroca(montar('Texto.', python, ex('um'), ex('dois'), quiz(1)), /pelo menos 2 perguntas/);
  comTroca(montar('Texto.', ex('um'), ex('dois'), quiz(2)), /pelo menos um exemplo executável/);
  comTroca(montar(ex('um'), 'Texto.', python, ex('dois'), quiz(2)), /precisa começar com a explicação/);
  comTroca(
    montar('Texto.', '```python invento\nx\n```', ex('um'), ex('dois'), quiz(2)),
    /opção desconhecida depois de ```python: "invento"/
  );
  comTroca(
    {
      'cursos/python/aulas/aula-em-breve.md': mini['cursos/python/aulas/aula-em-breve.md'].replace(
        /exercicios-planejados:[\s\S]*?\n---/,
        '---'
      ),
    },
    /precisa de "exercicios-planejados"/
  );
});

test('exercícios extras, páginas de erro e guias: assunto, nome do arquivo e blocos proibidos', () => {
  comTroca({ 'exercicios/assuntos.json': '[]' }, /precisa ser uma lista de assuntos/);
  comTroca({ 'exercicios/assuntos.json': '[{"titulo":"x"}]' }, /assunto inválido ou repetido/);
  comTroca(
    { 'exercicios/facil-extra.md': mini['exercicios/facil-extra.md'].replace('assunto: condicoes', 'assunto: outro') },
    /assunto "outro" não existe/
  );
  comTroca(
    {
      'exercicios/facil-extra.md': `${mini['exercicios/facil-extra.md']}\n:::fim\n\nTexto fora.\n\n:::quiz\n? P\n+ a\n- b\n= x`,
    },
    /conteúdo fora do formato/
  );
  comTroca({ 'guias/Nome Ruim.md': mini['guias/depois.md'] }, /nome de arquivo inválido/);
  comTroca({ 'guias/depois.md': `${mini['guias/depois.md']}\n${exercicio()}` }, /páginas de guias não aceitam/);
  comTroca(
    { 'guias/depois.md': mini['guias/depois.md'].replace(/(\n---\n)[\s\S]*$/, '$1\n:::faq\nP: a\nR: b\n:::fim\n') },
    /página sem texto/
  );
  gravarConteudo('recusas', { 'erros/nameerror.md': mini['erros/nameerror.md'].replace('ordem: 1', 'ordem: 2') });
  assert.deepEqual(
    carregarTudo().erros.map(e => e.slug),
    ['nameerror', 'typeerror'],
    'empate na ordem é resolvido pelo nome'
  );
});

test('glossário: texto ou código antes do primeiro termo, termo repetido, definição curta e arquivo ausente', () => {
  const com = texto => {
    gravarConteudo('recusas', { 'glossario.md': texto });
    return carregarGlossario();
  };
  const longa = 'Uma definição comprida o bastante para passar na regra.';
  assert.throws(() => com('```python\nx\n```\n'), /bloco de código antes/);
  assert.throws(() => com(`introdução\n## A\n\n${longa}`), /texto antes do primeiro termo/);
  assert.throws(() => com(`## A\n\n${longa}\n\n## a\n\n${longa}`), /termo repetido: a/);
  assert.throws(() => com('## A\n\ncurta'), /curta demais/);
  assert.deepEqual(
    com(`\n## Zebra\n\n${longa}\n\n## Árvore\n\n${longa}`).map(t => t.termo),
    ['Árvore', 'Zebra']
  );
  assert.deepEqual(com(null), []);
});
