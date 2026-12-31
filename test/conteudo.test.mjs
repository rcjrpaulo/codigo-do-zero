import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { lerCorpo, lerInfoPython, carregarTudo, todosOsExemplos } from '../scripts/lib/conteudo.mjs';
import { ErroDeConteudo } from '../scripts/lib/frontmatter.mjs';

const RAIZ = fileURLToPath(new URL('../', import.meta.url));

const EXERCICIO = `:::exercicio dobro
titulo: Dobro

Mostre o dobro do número lido.

:::inicial
\`\`\`python
n = int(input())
\`\`\`
:::dica
Multiplique por 2.
:::dica
Use \`print(n * 2)\`.
:::solucao
\`\`\`python
n = int(input())
print(n * 2)
\`\`\`
Lemos o número e mostramos o dobro.
:::teste Quatro
\`\`\`entrada
4
\`\`\`
\`\`\`saida
8
\`\`\`
:::fim
`;

test('lerInfoPython entende as opções dos blocos de código', () => {
  assert.equal(lerInfoPython('texto'), null);
  assert.equal(lerInfoPython('saida'), null);
  assert.deepEqual(lerInfoPython('python entradas=Ana|20').entradas, ['Ana', '20']);
  assert.equal(lerInfoPython('python erro=NameError').esperaErro, 'NameError');
  assert.equal(lerInfoPython('python erro').esperaErro, true);
  assert.equal(lerInfoPython('python estatico').estatico, true);
  assert.throws(() => lerInfoPython('python inventado=1'));
});

test('lerCorpo monta exercício completo com enunciado, inicial, dicas, solução e testes', () => {
  const blocos = lerCorpo(`Texto antes.\n\n${EXERCICIO}`, 'x.md');
  assert.deepEqual(
    blocos.map(b => b.tipo),
    ['md', 'exercicio']
  );
  const ex = blocos[1];
  assert.equal(ex.id, 'dobro');
  assert.equal(ex.titulo, 'Dobro');
  assert.equal(ex.inicial, 'n = int(input())');
  assert.equal(ex.dicas.length, 2);
  assert.equal(ex.solucao.codigo, 'n = int(input())\nprint(n * 2)');
  assert.deepEqual(ex.testes, [
    { nome: 'Quatro', entrada: ['4'], modo: 'exata', arquivos: {}, arquivosEsperados: {}, saida: '8' },
  ]);
});

test('exercício sem teste, sem dica suficiente, sem solução ou sem explicação é recusado', () => {
  const semTeste = EXERCICIO.replace(/:::teste Quatro[\s\S]*?:::fim/, ':::fim');
  assert.throws(() => lerCorpo(semTeste, 'x.md'), /pelo menos 1 teste/);
  const umaDica = EXERCICIO.replace(':::dica\nMultiplique por 2.\n', '');
  assert.throws(() => lerCorpo(umaDica, 'x.md'), /pelo menos 2 dicas/);
  const semSolucao = EXERCICIO.replace(/:::solucao[\s\S]*?(?=:::teste)/, '');
  assert.throws(() => lerCorpo(semSolucao, 'x.md'), /falta a :::solucao/);
  const semExplicacao = EXERCICIO.replace('Lemos o número e mostramos o dobro.\n', '');
  assert.throws(() => lerCorpo(semExplicacao, 'x.md'), /explicação/);
  const testeVazio = EXERCICIO.replace('```saida\n8\n```\n', '');
  assert.throws(() => lerCorpo(testeVazio, 'x.md'), /sem nada para conferir/);
  const semFim = EXERCICIO.replace(':::fim\n', '');
  assert.throws(() => lerCorpo(semFim, 'x.md'), /nunca fechado/);
  assert.throws(() => lerCorpo(':::dica\nsolta\n', 'x.md'), ErroDeConteudo);
  assert.throws(
    () => lerCorpo(EXERCICIO.replace(':::exercicio dobro', ':::exercicio Dobro Ruim'), 'x.md'),
    /id de exercício inválido/
  );
});

test('o conteúdo real do repositório carrega e cumpre o combinado', () => {
  const tudo = carregarTudo();
  const aulas = tudo.curso.modulos.flatMap(m => m.aulas);
  assert.equal(tudo.curso.modulos.length, 13);
  assert.ok(aulas.length >= 45, `aulas: ${aulas.length}`);
  const completas = aulas.filter(a => a.meta.status === 'completo');
  assert.ok(completas.length >= 16, `aulas completas: ${completas.length}`);
  for (const modulo of tudo.curso.modulos.slice(0, 4))
    for (const a of modulo.aulas) assert.equal(a.meta.status, 'completo', a.slug);
  for (const a of completas) {
    assert.ok(a.exercicios.length >= 2 && a.exercicios.length <= 6, `${a.slug}: ${a.exercicios.length} exercícios`);
    assert.ok(a.quiz.perguntas.length >= 2, a.slug);
    for (const ex of a.exercicios) {
      assert.ok(ex.testes.length >= 1 && ex.dicas.length >= 2 && ex.solucao.codigo.trim(), `${a.slug}.${ex.id}`);
    }
  }
  for (const a of aulas.filter(x => x.meta.status === 'esqueleto')) {
    assert.ok(a.meta.objetivos.length >= 2 && a.meta['exercicios-planejados'].length >= 2, a.slug);
  }
  assert.ok(tudo.extras.exercicios.length >= 40, `extras: ${tudo.extras.exercicios.length}`);
  const ids = new Set();
  for (const d of [
    ...completas.flatMap(a => a.exercicios.map(e => e.idGlobal)),
    ...tudo.extras.exercicios.map(e => e.exercicio.idGlobal),
  ]) {
    assert.ok(!ids.has(d), `id repetido: ${d}`);
    ids.add(d);
  }
  assert.ok(tudo.erros.length >= 8, `páginas de erro: ${tudo.erros.length}`);
  for (const e of tudo.erros) assert.ok(todosOsExemplos(e).length >= 1, `${e.slug} sem exemplo executável`);
  assert.ok(tudo.guias.length >= 5, `guias: ${tudo.guias.length}`);
  assert.ok(tudo.glossario.length >= 40, `termos: ${tudo.glossario.length}`);
});

// ---------- o validador de verdade, contra conteúdo quebrado de propósito ----------
const TMP = join(RAIZ, 'test', '.tmp');
const AULA =
  '---\ntitulo: Aula de teste\ndescricao: Uma aula em esqueleto usada apenas pelos testes automáticos do validador de conteúdo.\nminutos: 20\nstatus: esqueleto\nobjetivos:\n  - Um\n  - Dois\nexercicios-planejados:\n  - Um\n  - Dois\n---\n';
const FRENTE =
  '---\ntitulo: Dobro\ndescricao: Exercício de teste do validador que lê um número inteiro e mostra o dobro dele na tela.\nassunto: basico\nnivel: facil\n---\n';
const CORPO = EXERCICIO.replace(':::exercicio dobro\ntitulo: Dobro\n', '').replace(/:::fim\n$/, '');

function validarCom(nome, corpoDoExercicio, guia) {
  const pasta = join(TMP, nome);
  rmSync(pasta, { recursive: true, force: true });
  mkdirSync(join(pasta, 'cursos', 'python', 'aulas'), { recursive: true });
  mkdirSync(join(pasta, 'exercicios'), { recursive: true });
  writeFileSync(
    join(pasta, 'cursos', 'python', 'curso.json'),
    JSON.stringify({
      titulo: 'T',
      descricao: 'D',
      modulos: [{ id: 'm', titulo: 'M', descricao: 'D', aulas: ['aula-teste'] }],
    })
  );
  writeFileSync(join(pasta, 'cursos', 'python', 'aulas', 'aula-teste.md'), AULA);
  writeFileSync(
    join(pasta, 'exercicios', 'assuntos.json'),
    JSON.stringify([{ id: 'basico', titulo: 'Básico', descricao: 'Básico' }])
  );
  writeFileSync(join(pasta, 'exercicios', 'dobro.md'), FRENTE + corpoDoExercicio);
  if (guia) {
    mkdirSync(join(pasta, 'guias'), { recursive: true });
    writeFileSync(
      join(pasta, 'guias', 'guia-teste.md'),
      `---\ntitulo: Guia de teste\ndescricao: Um guia usado apenas pelos testes automáticos do validador de conteúdo do site.\nresumo: Guia de teste.\nordem: 1\natualizado: 2026-12-30\n---\n\n${guia}`
    );
  }
  const r = spawnSync(process.execPath, [join(RAIZ, 'scripts', 'validar.mjs')], {
    env: { ...process.env, CONTEUDO: pasta },
    encoding: 'utf8',
  });
  return { codigo: r.status, texto: r.stdout + r.stderr };
}

test('npm run validar: passa com exercício correto', () => {
  const r = validarCom('certo', CORPO);
  assert.equal(r.codigo, 0, r.texto);
  assert.match(r.texto, /1 exercícios, 1 testes/);
});

test('npm run validar: falha quando a solução de referência não passa no teste', () => {
  const r = validarCom(
    'solucao-errada',
    CORPO.replace('n = int(input())\nprint(n * 2)', 'n = int(input())\nprint(n * 3)')
  );
  assert.equal(r.codigo, 1, r.texto);
  assert.match(r.texto, /solução de referência NÃO passa no teste "Quatro"/);
});

test('npm run validar: falha quando o teste não confere nada (código inicial já passa)', () => {
  const r = validarCom(
    'teste-fraco',
    CORPO.replace(
      '```python\nn = int(input())\n```\n:::dica',
      '```python\nn = int(input())\nprint(n * 2)\n```\n:::dica'
    )
  );
  assert.equal(r.codigo, 1, r.texto);
  assert.match(r.texto, /já passa em todos os testes/);
});

test('npm run validar: falha quando falta teste, dica ou solução', () => {
  assert.equal(validarCom('sem-teste', CORPO.replace(/:::teste Quatro[\s\S]*$/, '')).codigo, 1);
  assert.equal(validarCom('sem-dica', CORPO.replace(/:::dica\n[^\n]*\n/g, '')).codigo, 1);
  const r = validarCom('sem-solucao', CORPO.replace(/:::solucao[\s\S]*?(?=:::teste)/, ''));
  assert.equal(r.codigo, 1);
  assert.match(r.texto, /ERRO DE FORMATO/);
});

test('npm run validar: falha quando um exemplo de página dá erro, ou não dá o erro prometido', () => {
  const quebrado = validarCom('exemplo-quebrado', CORPO, 'Veja:\n\n```python\nprint(variavel_que_nao_existe)\n```\n');
  assert.equal(quebrado.codigo, 1, quebrado.texto);
  assert.match(quebrado.texto, /o exemplo dá erro/);
  const semErro = validarCom('exemplo-sem-erro', CORPO, 'Veja:\n\n```python erro=NameError\nprint(1)\n```\n');
  assert.equal(semErro.codigo, 1, semErro.texto);
  const esperado = validarCom('exemplo-esperado', CORPO, 'Veja:\n\n```python erro=NameError\nprint(x)\n```\n');
  assert.equal(esperado.codigo, 0, esperado.texto);
});
