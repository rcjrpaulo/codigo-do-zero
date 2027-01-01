import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseBody, parsePythonInfo, loadAll, allExamples } from '../scripts/lib/content.mjs';
import { ContentError } from '../scripts/lib/frontmatter.mjs';

const ROOT = fileURLToPath(new URL('../', import.meta.url));

const EXERCISE = `:::exercise dobro
title: Dobro

Mostre o dobro do número lido.

:::starter
\`\`\`python
n = int(input())
\`\`\`
:::hint
Multiplique por 2.
:::hint
Use \`print(n * 2)\`.
:::solution
\`\`\`python
n = int(input())
print(n * 2)
\`\`\`
Lemos o número e mostramos o dobro.
:::test Quatro
\`\`\`input
4
\`\`\`
\`\`\`output
8
\`\`\`
:::end
`;

test('parsePythonInfo understands the options of the code blocks', () => {
  assert.equal(parsePythonInfo('texto'), null);
  assert.equal(parsePythonInfo('output'), null);
  assert.deepEqual(parsePythonInfo('python inputs=Ana|20').inputs, ['Ana', '20']);
  assert.equal(parsePythonInfo('python error=NameError').expectsError, 'NameError');
  assert.equal(parsePythonInfo('python error').expectsError, true);
  assert.equal(parsePythonInfo('python static').static, true);
  assert.throws(() => parsePythonInfo('python invented=1'));
});

test('parseBody builds a complete exercise with statement, starter, hints, solution and test cases', () => {
  const blocks = parseBody(`Texto antes.\n\n${EXERCISE}`, 'x.md');
  assert.deepEqual(
    blocks.map(b => b.type),
    ['md', 'exercise']
  );
  const ex = blocks[1];
  assert.equal(ex.id, 'dobro');
  assert.equal(ex.title, 'Dobro');
  assert.equal(ex.starter, 'n = int(input())');
  assert.equal(ex.hints.length, 2);
  assert.equal(ex.solution.code, 'n = int(input())\nprint(n * 2)');
  assert.deepEqual(ex.testCases, [
    { name: 'Quatro', input: ['4'], mode: 'exact', files: {}, expectedFiles: {}, output: '8' },
  ]);
});

test('an exercise without a test, without enough hints, without a solution or without an explanation is refused', () => {
  const withoutTestCase = EXERCISE.replace(/:::test Quatro[\s\S]*?:::end/, ':::end');
  assert.throws(() => parseBody(withoutTestCase, 'x.md'), /at least 1 test/);
  const oneHint = EXERCISE.replace(':::hint\nMultiplique por 2.\n', '');
  assert.throws(() => parseBody(oneHint, 'x.md'), /at least 2 hints/);
  const withoutSolution = EXERCISE.replace(/:::solution[\s\S]*?(?=:::test)/, '');
  assert.throws(() => parseBody(withoutSolution, 'x.md'), /missing the :::solution/);
  const withoutExplanation = EXERCISE.replace('Lemos o número e mostramos o dobro.\n', '');
  assert.throws(() => parseBody(withoutExplanation, 'x.md'), /explanation/);
  const emptyTestCase = EXERCISE.replace('```output\n8\n```\n', '');
  assert.throws(() => parseBody(emptyTestCase, 'x.md'), /nothing to check/);
  const unclosed = EXERCISE.replace(':::end\n', '');
  assert.throws(() => parseBody(unclosed, 'x.md'), /never closed/);
  assert.throws(() => parseBody(':::hint\nsolta\n', 'x.md'), ContentError);
  assert.throws(
    () => parseBody(EXERCISE.replace(':::exercise dobro', ':::exercise Dobro Ruim'), 'x.md'),
    /invalid exercise id/
  );
});

test('the real content of the repository loads and keeps its promises', () => {
  const everything = loadAll();
  const lessons = everything.course.modules.flatMap(m => m.lessons);
  assert.equal(everything.course.modules.length, 13);
  assert.ok(lessons.length >= 45, `lessons: ${lessons.length}`);
  const complete = lessons.filter(a => a.meta.status === 'complete');
  assert.ok(complete.length >= 16, `complete lessons: ${complete.length}`);
  for (const module of everything.course.modules.slice(0, 4))
    for (const a of module.lessons) assert.equal(a.meta.status, 'complete', a.slug);
  for (const a of complete) {
    assert.ok(a.exercises.length >= 2 && a.exercises.length <= 6, `${a.slug}: ${a.exercises.length} exercises`);
    assert.ok(a.quiz.questions.length >= 2, a.slug);
    for (const ex of a.exercises) {
      assert.ok(ex.testCases.length >= 1 && ex.hints.length >= 2 && ex.solution.code.trim(), `${a.slug}.${ex.id}`);
    }
  }
  for (const a of lessons.filter(x => x.meta.status === 'skeleton')) {
    assert.ok(a.meta.objectives.length >= 2 && a.meta['planned-exercises'].length >= 2, a.slug);
  }
  assert.ok(everything.extras.exercises.length >= 40, `extras: ${everything.extras.exercises.length}`);
  const ids = new Set();
  for (const d of [
    ...complete.flatMap(a => a.exercises.map(e => e.globalId)),
    ...everything.extras.exercises.map(e => e.exercise.globalId),
  ]) {
    assert.ok(!ids.has(d), `repeated id: ${d}`);
    ids.add(d);
  }
  assert.ok(everything.errors.length >= 8, `error pages: ${everything.errors.length}`);
  for (const e of everything.errors) assert.ok(allExamples(e).length >= 1, `${e.slug} without a runnable example`);
  assert.ok(everything.guides.length >= 5, `guides: ${everything.guides.length}`);
  assert.ok(everything.glossary.length >= 40, `terms: ${everything.glossary.length}`);
});

// ---------- the real validator, against content broken on purpose ----------
const TMP = join(ROOT, 'test', '.tmp');
const LESSON =
  '---\ntitle: Aula de teste\ndescription: Uma aula em esqueleto usada apenas pelos testes automáticos do validador de conteúdo.\nminutes: 20\nstatus: skeleton\nobjectives:\n  - Um\n  - Dois\nplanned-exercises:\n  - Um\n  - Dois\n---\n';
const FRONT_MATTER =
  '---\ntitle: Dobro\ndescription: Exercício de teste do validador que lê um número inteiro e mostra o dobro dele na tela.\ntopic: basico\nlevel: easy\n---\n';
const BODY = EXERCISE.replace(':::exercise dobro\ntitle: Dobro\n', '').replace(/:::end\n$/, '');

function validateWith(name, exerciseBody, guide) {
  const dir = join(TMP, name);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(join(dir, 'courses', 'python', 'lessons'), { recursive: true });
  mkdirSync(join(dir, 'exercises'), { recursive: true });
  writeFileSync(
    join(dir, 'courses', 'python', 'course.json'),
    JSON.stringify({
      title: 'T',
      description: 'D',
      modules: [{ id: 'm', title: 'M', description: 'D', lessons: ['aula-teste'] }],
    })
  );
  writeFileSync(join(dir, 'courses', 'python', 'lessons', 'aula-teste.md'), LESSON);
  writeFileSync(
    join(dir, 'exercises', 'topics.json'),
    JSON.stringify([{ id: 'basico', title: 'Básico', description: 'Básico' }])
  );
  writeFileSync(join(dir, 'exercises', 'dobro.md'), FRONT_MATTER + exerciseBody);
  if (guide) {
    mkdirSync(join(dir, 'guides'), { recursive: true });
    writeFileSync(
      join(dir, 'guides', 'guia-teste.md'),
      `---\ntitle: Guia de teste\ndescription: Um guia usado apenas pelos testes automáticos do validador de conteúdo do site.\nsummary: Guia de teste.\norder: 1\nupdated: 2026-12-30\n---\n\n${guide}`
    );
  }
  const r = spawnSync(process.execPath, [join(ROOT, 'scripts', 'validate.mjs')], {
    env: { ...process.env, CONTENT: dir },
    encoding: 'utf8',
  });
  return { code: r.status, text: r.stdout + r.stderr };
}

test('npm run validate: passes with a correct exercise', () => {
  const r = validateWith('correct', BODY);
  assert.equal(r.code, 0, r.text);
  assert.match(r.text, /1 exercises, 1 tests/);
});

test('npm run validate: fails when the reference solution does not pass the test', () => {
  const r = validateWith(
    'wrong-solution',
    BODY.replace('n = int(input())\nprint(n * 2)', 'n = int(input())\nprint(n * 3)')
  );
  assert.equal(r.code, 1, r.text);
  assert.match(r.text, /reference solution does NOT pass the test case "Quatro"/);
});

test('npm run validate: fails when the test checks nothing (the starter code already passes)', () => {
  const r = validateWith(
    'weak-test',
    BODY.replace('```python\nn = int(input())\n```\n:::hint', '```python\nn = int(input())\nprint(n * 2)\n```\n:::hint')
  );
  assert.equal(r.code, 1, r.text);
  assert.match(r.text, /already passes all the test cases/);
});

test('npm run validate: fails when a test, hint or solution is missing', () => {
  assert.equal(validateWith('no-test', BODY.replace(/:::test Quatro[\s\S]*$/, '')).code, 1);
  assert.equal(validateWith('no-hint', BODY.replace(/:::hint\n[^\n]*\n/g, '')).code, 1);
  const r = validateWith('no-solution', BODY.replace(/:::solution[\s\S]*?(?=:::test)/, ''));
  assert.equal(r.code, 1);
  assert.match(r.text, /FORMAT ERROR/);
});

test('npm run validate: fails when a page example raises an error, or does not raise the promised error', () => {
  const broken = validateWith('broken-example', BODY, 'Veja:\n\n```python\nprint(variavel_que_nao_existe)\n```\n');
  assert.equal(broken.code, 1, broken.text);
  assert.match(broken.text, /the example raises an error/);
  const withoutError = validateWith(
    'example-without-error',
    BODY,
    'Veja:\n\n```python error=NameError\nprint(1)\n```\n'
  );
  assert.equal(withoutError.code, 1, withoutError.text);
  const expected = validateWith('expected-example', BODY, 'Veja:\n\n```python error=NameError\nprint(x)\n```\n');
  assert.equal(expected.code, 0, expected.text);
});
