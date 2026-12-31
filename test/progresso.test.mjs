import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  VERSAO,
  APP,
  LIMITES,
  progressoVazio,
  dataValida,
  validarProgresso,
  registrarExercicio,
  registrarQuiz,
  registrarVisita,
  calcularSequencia,
  resumoDoCurso,
  validarRascunhos,
  exportarProgresso,
  importarProgresso,
  juntarProgressos,
  horasEstimadas,
  limparNome,
  ehIdDeExercicio,
} from '../src/js/nucleo/progresso.js';

const MAPA = {
  curso: 'Python do Zero',
  modulos: [
    {
      id: 'm1',
      titulo: 'Um',
      aulas: [
        { slug: 'aula-a', titulo: 'A', minutos: 30, publicada: true, exercicios: ['aula-a.um', 'aula-a.dois'] },
        { slug: 'aula-b', titulo: 'B', minutos: 45, publicada: true, exercicios: ['aula-b.um'] },
      ],
    },
    {
      id: 'm2',
      titulo: 'Dois',
      aulas: [{ slug: 'aula-c', titulo: 'C', minutos: 60, publicada: false, exercicios: [] }],
    },
  ],
};

test('dataValida aceita só datas reais em AAAA-MM-DD', () => {
  assert.equal(dataValida('2026-12-30'), true);
  assert.equal(dataValida('2028-02-29'), true);
  for (const ruim of [
    '2026-02-30',
    '2026-13-01',
    '26-12-30',
    '2026-12-30T10:00',
    '1999-01-01',
    '9999-01-01',
    '',
    null,
    20261230,
    '<b>',
  ])
    assert.equal(dataValida(ruim), false, String(ruim));
});

test('validarProgresso devolve objeto novo e descarta o que é inválido', () => {
  const bruto = {
    v: VERSAO,
    exercicios: {
      'aula-a.um': { ok: true, t: 2, em: '2026-12-29' },
      'aula-a.dois': { ok: 'sim', t: 1 },
      '<img src=x onerror=alert(1)>': { ok: true, t: 1, em: '2026-12-29' },
      'javascript:alert(1)': { ok: true },
      'aula-b.um': { ok: true, t: -5, em: '<script>' },
      'x.y': null,
    },
    quizzes: { 'aula-a': '2026-12-29', 'aula b': '2026-12-29', 'aula-c': 'ontem' },
    dias: ['2026-12-29', '2026-12-29', 'lixo', 42, '2026-12-28', '<svg onload=alert(1)>'],
    ultima: '../../etc/passwd',
    extra: { qualquer: 'coisa' },
  };
  const r = validarProgresso(bruto);
  assert.equal(r.ok, true);
  assert.deepEqual(r.progresso, {
    v: 1,
    exercicios: { 'aula-a.um': { ok: true, t: 2, em: '2026-12-29' }, 'aula-b.um': { ok: true, t: 0, em: null } },
    quizzes: { 'aula-a': '2026-12-29' },
    dias: ['2026-12-28', '2026-12-29'],
    ultima: null,
  });
  assert.equal(r.descartados, 9);
  assert.notEqual(r.progresso.exercicios, bruto.exercicios);
});

test('validarProgresso recusa tipos errados e versão desconhecida', () => {
  for (const ruim of [null, undefined, 'texto', 42, [], true, { v: 2 }, { v: '1' }, {}]) {
    const r = validarProgresso(ruim);
    assert.equal(r.ok, false);
    assert.deepEqual(r.progresso, progressoVazio());
  }
});

test('__proto__, constructor e prototype nunca poluem objetos', () => {
  const texto =
    '{"app":"codigo-do-zero","progresso":{"v":1,"__proto__":{"poluido":true},"exercicios":{"__proto__":{"ok":true,"t":1},"constructor.prototype":{"ok":true,"t":1},"constructor":{"ok":true,"t":1}},"quizzes":{"__proto__":"2026-12-29","constructor":"2026-12-29","prototype":"2026-12-29"},"dias":[],"ultima":"__proto__"},"rascunhos":{"__proto__":"x","constructor":"y","aula-a.um":"print(1)"}}';
  const r = importarProgresso(texto);
  assert.equal(r.ok, true);
  assert.deepEqual(Object.keys(r.progresso.exercicios), []);
  assert.deepEqual(Object.keys(r.progresso.quizzes), []);
  assert.equal(r.progresso.ultima, null);
  assert.deepEqual(r.rascunhos, { 'aula-a.um': 'print(1)' });
  assert.equal({}.poluido, undefined);
  assert.equal(Object.prototype.poluido, undefined);
  assert.equal(Object.getPrototypeOf(r.progresso.exercicios), Object.prototype);
  assert.equal(ehIdDeExercicio('__proto__'), false);
});

test('importarProgresso recusa arquivo que não é do site, JSON inválido e arquivo gigante', () => {
  assert.equal(importarProgresso('não é json').ok, false);
  assert.equal(importarProgresso('{"app":"outro-site","progresso":{"v":1}}').ok, false);
  assert.equal(importarProgresso('{"app":"codigo-do-zero"}').ok, false);
  assert.equal(importarProgresso('[1,2,3]').ok, false);
  assert.equal(importarProgresso('null').ok, false);
  assert.equal(
    importarProgresso(`{"app":"codigo-do-zero","progresso":{"v":1},"lixo":"${'x'.repeat(LIMITES.tamanhoArquivo)}"}`).ok,
    false
  );
  assert.equal(importarProgresso(12345).ok, false);
  assert.equal(importarProgresso('{"app":"codigo-do-zero","progresso":{"v":99}}').ok, false);
});

test('exportar e importar fazem ida e volta sem perder nada', () => {
  let p = progressoVazio();
  p = registrarExercicio(p, 'aula-a.um', false, '2026-12-28');
  p = registrarExercicio(p, 'aula-a.um', true, '2026-12-29');
  p = registrarQuiz(p, 'aula-a', '2026-12-29');
  p = registrarVisita(p, 'aula-b');
  const texto = exportarProgresso(p, new Date('2026-12-30T12:00:00Z'), {
    'aula-a.um': 'print("oi")',
    'id inválido': 'x',
  });
  const dados = JSON.parse(texto);
  assert.equal(dados.app, APP);
  assert.deepEqual(Object.keys(dados).sort(), ['app', 'exportadoEm', 'progresso', 'rascunhos']);
  const r = importarProgresso(texto);
  assert.equal(r.ok, true);
  assert.equal(r.descartados, 0);
  assert.deepEqual(r.progresso, p);
  assert.deepEqual(r.rascunhos, { 'aula-a.um': 'print("oi")' });
});

test('registrarExercicio conta tentativas, guarda a data da primeira vez que passou e não desfaz acerto', () => {
  let p = registrarExercicio(progressoVazio(), 'aula-a.um', false, '2026-12-28');
  assert.deepEqual(p.exercicios['aula-a.um'], { ok: false, t: 1, em: null });
  assert.deepEqual(p.dias, []);
  p = registrarExercicio(p, 'aula-a.um', true, '2026-12-29');
  assert.deepEqual(p.exercicios['aula-a.um'], { ok: true, t: 2, em: '2026-12-29' });
  p = registrarExercicio(p, 'aula-a.um', false, '2026-12-30');
  assert.equal(p.exercicios['aula-a.um'].ok, true);
  assert.equal(p.exercicios['aula-a.um'].em, '2026-12-29');
  assert.deepEqual(p.dias, ['2026-12-29']);
  assert.deepEqual(registrarExercicio(progressoVazio(), '<script>', true, '2026-12-29'), progressoVazio());
});

test('sequência de dias: atual vale se estudou hoje ou ontem', () => {
  const dias = ['2026-12-20', '2026-12-21', '2026-12-22', '2026-12-28', '2026-12-29'];
  assert.deepEqual(calcularSequencia(dias, '2026-12-29'), { atual: 2, melhor: 3, estudouHoje: true, total: 5 });
  assert.deepEqual(calcularSequencia(dias, '2026-12-30'), { atual: 2, melhor: 3, estudouHoje: false, total: 5 });
  assert.equal(calcularSequencia(dias, '2026-12-31').atual, 0);
  assert.deepEqual(calcularSequencia([], '2026-12-30'), { atual: 0, melhor: 0, estudouHoje: false, total: 0 });
  assert.equal(calcularSequencia(['2026-12-31', '2027-01-01'], '2027-01-01').atual, 2);
  assert.equal(calcularSequencia(['2028-02-28', '2028-02-29', '2028-03-01'], '2028-03-01').atual, 3);
  assert.equal(calcularSequencia(['lixo', null, '2026-12-30'], '2026-12-30').atual, 1);
});

test('resumoDoCurso: aula conclui com todos os exercícios; esqueleto não conta; certificado só no fim', () => {
  let p = progressoVazio();
  let r = resumoDoCurso(p, MAPA);
  assert.equal(r.aulasPublicadas, 2);
  assert.equal(r.exerciciosTotal, 3);
  assert.equal(r.percentual, 0);
  assert.equal(r.proxima, 'aula-a');
  assert.equal(r.completo, false);
  p = registrarExercicio(p, 'aula-a.um', true, '2026-12-29');
  p = registrarExercicio(p, 'aula-a.dois', true, '2026-12-29');
  r = resumoDoCurso(p, MAPA);
  assert.equal(r.aulasConcluidas, 1);
  assert.equal(r.percentual, 66);
  assert.equal(r.minutosConcluidos, 30);
  assert.equal(r.proxima, 'aula-b');
  p = registrarExercicio(p, 'aula-b.um', true, '2026-12-30');
  r = resumoDoCurso(p, MAPA);
  assert.equal(r.completo, true);
  assert.equal(r.minutosConcluidos, 75);
  assert.equal(horasEstimadas(r.minutosConcluidos), 1);
  assert.equal(resumoDoCurso(p, null).completo, false);
  assert.equal(resumoDoCurso(p, { modulos: [] }).completo, false);
});

test('juntarProgressos mantém acertos dos dois lados', () => {
  const a = registrarExercicio(progressoVazio(), 'aula-a.um', true, '2026-12-20');
  let b = registrarExercicio(progressoVazio(), 'aula-a.um', false, '2026-12-25');
  b = registrarExercicio(b, 'aula-b.um', true, '2026-12-25');
  const j = juntarProgressos(a, b);
  assert.equal(j.exercicios['aula-a.um'].ok, true);
  assert.equal(j.exercicios['aula-a.um'].em, '2026-12-20');
  assert.equal(j.exercicios['aula-b.um'].ok, true);
  assert.deepEqual(j.dias, ['2026-12-20', '2026-12-25']);
  assert.deepEqual(juntarProgressos('lixo', { v: 99 }), progressoVazio());
});

test('rascunhos: só ids válidos e texto dentro do limite', () => {
  assert.deepEqual(
    validarRascunhos({
      'aula-a.um': 'x = 1',
      'livre.editor': '<img src=x onerror=alert(1)>',
      ruim: 'x',
      'a.b': 42,
      'c.d': 'y'.repeat(LIMITES.tamanhoRascunho + 1),
    }),
    { 'aula-a.um': 'x = 1', 'livre.editor': '<img src=x onerror=alert(1)>' }
  );
  assert.deepEqual(validarRascunhos(null), {});
  assert.deepEqual(validarRascunhos(['a']), {});
});

test('limparNome tira quebras, sinais de tag e limita o tamanho; horasEstimadas arredonda para baixo', () => {
  assert.equal(limparNome('  Maria   da\nSilva  '), 'Maria da Silva');
  assert.equal(limparNome('<img src=x onerror=alert(1)>'), 'img src=x onerror=alert(1)');
  assert.equal(limparNome('a'.repeat(200)).length, 60);
  assert.equal(limparNome(null), '');
  assert.equal(horasEstimadas(0), 0);
  assert.equal(horasEstimadas(59), 1);
  assert.equal(horasEstimadas(179), 2);
  assert.equal(horasEstimadas(NaN), 0);
});

test('limites: progresso e rascunhos gigantes são cortados, datas inválidas não entram', () => {
  const muitos = Object.fromEntries(Array.from({ length: LIMITES.rascunhos + 5 }, (_, i) => [`a.b${i}`, 'x']));
  assert.equal(Object.keys(validarRascunhos(muitos)).length, LIMITES.rascunhos);
  const p = registrarExercicio(progressoVazio(), 'a.b', true, 'hoje');
  assert.deepEqual([p.exercicios['a.b'], p.dias], [{ ok: true, t: 1, em: null }, []]);
  assert.deepEqual(registrarQuiz(progressoVazio(), 'aula', 'hoje'), progressoVazio());
  assert.deepEqual(
    registrarQuiz(registrarQuiz(progressoVazio(), 'aula', '2026-12-29'), 'aula', '2026-12-30').quizzes,
    { aula: '2026-12-29' },
    'a data do quiz é a da primeira vez'
  );
  assert.equal(calcularSequencia(null, '2026-12-30').total, 0);
  assert.equal(calcularSequencia(['2026-12-30'], 'hoje').atual, 0);
});

test('continuar: volta à última aula visitada se ela está pendente; senão, à primeira pendente', () => {
  const aula = slug => ({ slug, titulo: slug, publicada: true, minutos: 5, exercicios: [`${slug}.um`] });
  const mapa = { curso: 'C', modulos: [{ id: 'm', titulo: 'M', aulas: [aula('a'), aula('b'), aula('c')] }] };
  const visitouC = registrarVisita(progressoVazio(), 'c');
  assert.equal(resumoDoCurso(visitouC, mapa).proxima, 'a');
  assert.equal(resumoDoCurso(visitouC, mapa).continuar, 'c');
  const concluiuC = registrarExercicio(visitouC, 'c.um', true, '2026-12-29');
  assert.equal(resumoDoCurso(concluiuC, mapa).continuar, 'a');
});

test('resumoDoCurso aguenta mapa incompleto; juntarProgressos usa o quiz mais antigo e soma acertos sem data', () => {
  const p = registrarExercicio(progressoVazio(), 'a.b', true, '2026-12-29');
  const r = resumoDoCurso(p, {
    modulos: [{ id: 'vazio' }, { id: 'm', aulas: [{ slug: 'sem-exercicio' }, { slug: 'a', exercicios: ['a.b'] }] }],
  });
  assert.deepEqual(
    [r.aulasPublicadas, r.aulasConcluidas, r.minutosTotal, r.minutosConcluidos, r.proxima],
    [2, 1, 0, 0, 'sem-exercicio']
  );
  const a = {
    v: 1,
    exercicios: { 'a.b': { ok: false, t: 3, em: null } },
    quizzes: { q: '2026-12-10', so: '2026-12-01' },
  };
  const b = {
    v: 1,
    exercicios: { 'a.b': { ok: true, t: 1, em: null } },
    quizzes: { q: '2026-12-05' },
    ultima: 'aula-b',
  };
  const j = juntarProgressos(a, b);
  assert.deepEqual(j.exercicios['a.b'], { ok: true, t: 3, em: null });
  assert.deepEqual(j.quizzes, { q: '2026-12-05', so: '2026-12-01' });
  assert.deepEqual(juntarProgressos(b, a).quizzes, j.quizzes);
  assert.equal(j.ultima, 'aula-b');
});
