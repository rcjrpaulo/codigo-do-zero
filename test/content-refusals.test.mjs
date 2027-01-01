// Each format rule of the content must refuse the mistake with a clear file and reason (lesson writers depend on it).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { writeContent, miniContent } from './support/mini-site.mjs';

process.env.CONTENT = writeContent('refusals');
const { parseBody, loadAll, loadGlossary } = await import('../scripts/lib/content.mjs');
const { ContentError } = await import('../scripts/lib/frontmatter.mjs');

const refuses = (body, reason) =>
  assert.throws(
    () => parseBody(body, 'x.md'),
    e => e instanceof ContentError && e.message.startsWith('x.md') && reason.test(e.message),
    `should refuse with ${reason}:\n${body}`
  );
const python = '```python\nx = 1\n```';

test('quiz: refuses a wrong format and joins an explanation written on more than one line', () => {
  const quiz = lines => `:::quiz\n${lines}\n:::end`;
  refuses(quiz(python), /does not accept code blocks/);
  refuses(quiz('?sem espaço'), /invalid quiz line/);
  refuses(quiz('- opção antes'), /must start with a "\? question" line/);
  refuses(quiz('? P\n+ a\n+ b\n= x'), /exactly one correct answer/);
  refuses(quiz('? P\n* a'), /invalid quiz line: "\* a"/);
  refuses(quiz('? P\n+ a\n= x'), /2 to 5 options/);
  refuses(quiz('? P\n- a\n- b\n= x'), /has no correct answer/);
  refuses(quiz('? P\n+ a\n- b'), /has no explanation/);
  refuses(':::quiz\n:::end', /empty quiz/);
  assert.equal(parseBody(quiz('? P\n+ a\n- b\n= um\n= dois'), 'x.md')[0].questions[0].explanation, 'um dois');
});

test('FAQ: refuses a wrong format and joins answers written on several lines', () => {
  const faq = lines => `:::faq\n${lines}\n:::end`;
  refuses(faq(python), /FAQ does not accept/);
  refuses(faq('A: resposta solta'), /must start with a "Q: question" line/);
  refuses(faq('Q: Só pergunta?'), /empty question or answer/);
  refuses(':::faq\n:::end', /empty FAQ/);
  assert.deepEqual(parseBody(faq('Q: A?\nA: um\ndois'), 'x.md')[0].items, [{ question: 'A?', answer: 'um dois' }]);
});

const exercise = ({
  top = 'title: T\n\nFaça.',
  starter = '',
  hints = ':::hint\nUm.\n:::hint\nDois.',
  solution = `:::solution\n${python}\nPorque sim.`,
  testCase = ':::test\n```output\n1\n```',
} = {}) => `:::exercise ex\n${top}\n${starter}\n${hints}\n${solution}\n${testCase}\n:::end`;

test('exercise: each required part has its own message; a test without a name is numbered', () => {
  const [ex] = parseBody(exercise({ top: '\n\ntitle: "Com aspas"\nFaça.' }), 'x.md');
  assert.deepEqual([ex.title, ex.testCases[0].name], ['Com aspas', 'Teste 1']);
  refuses(exercise({ top: '' }), /missing "title/);
  refuses(exercise({ top: python }), /missing "title/);
  refuses(exercise({ top: 'title: T' }), /missing the statement/);
  refuses(exercise({ starter: ':::starter\nsem código' }), /:::starter needs exactly one/);
  refuses(exercise({ hints: ':::hint\n\n:::hint\nDois.' }), /empty :::hint/);
  refuses(exercise({ solution: ':::solution\nsó texto' }), /:::solution needs a ```python block/);
  refuses(exercise({ solution: ':::solution\n```python\n\n```\nTexto.' }), /empty solution/);
  refuses(
    exercise({ solution: `:::solution\n${python}\nA.\n:::solution\n${python}\nB.` }),
    /more than one :::solution/
  );
  refuses(':::exercise ex\n:::quiz\n:::end', /unexpected inside :::exercise opened on line 1/);
  refuses('```python\nx', /never closed/);
});

test('exercise test: options and blocks outside the format', () => {
  const testCase = body => exercise({ testCase: `:::test T\n${body}` });
  refuses(testCase('frase solta'), /unexpected line inside :::test/);
  refuses(testCase('mode: similar'), /"exact" or "contains"/);
  refuses(testCase('seed: abc'), /seed must be an integer/);
  refuses(testCase('```file ../fora.txt\nx\n```'), /invalid file name/);
  refuses(testCase('```invented\nx\n```'), /unknown block/);
  refuses(testCase('```call\nf()\n```'), /also needs ```expected/);
  assert.deepEqual(parseBody(testCase('```input\n```\n```output\n1\n```'), 'x.md')[0].testCases[0].input, []);
});

const mini = miniContent();
const LESSON = 'courses/python/lessons/erros-sao-normais.md';
const COURSE = 'courses/python/course.json';
const withChanges = (changes, reason) => {
  writeContent('refusals', changes);
  assert.throws(loadAll, reason);
};
const course = change => {
  const c = JSON.parse(mini[COURSE]);
  change(c);
  return { [COURSE]: JSON.stringify(c) };
};

test('course.json: fields, ids, repeated, missing and leftover lessons', () => {
  withChanges({ [COURSE]: '{bad' }, /course\.json.*invalid JSON/s);
  withChanges(
    course(c => {
      delete c.description;
    }),
    /missing "description"/
  );
  withChanges(
    course(c => {
      delete c.modules[0].id;
    }),
    /module 1: invalid or repeated id/
  );
  withChanges(
    course(c => {
      c.modules[1].lessons = [];
    }),
    /title, description or lessons missing/
  );
  withChanges(
    course(c => {
      c.modules[1].lessons = ['segunda-aula'];
    }),
    /appears more than once/
  );
  withChanges(
    course(c => {
      c.modules[1].lessons = ['nao-existe'];
    }),
    /there is no content/
  );
  withChanges(
    course(c => {
      c.modules.pop();
    }),
    /is not listed in course\.json/
  );
});

test('lesson: number of exercises, quiz, example, starting with an explanation and a skeleton with a plan', () => {
  const lesson = change => ({ [LESSON]: change(mini[LESSON]) });
  const [frontMatter] = /^---[\s\S]*?\n---\n/.exec(mini[LESSON]);
  const ex = id => exercise().replace(':::exercise ex', `:::exercise ${id}`);
  const quiz = n => `:::quiz\n${'? P\n+ a\n- b\n= x\n'.repeat(n)}:::end`;
  const build = (...parts) => ({ [LESSON]: `${frontMatter}\n${parts.join('\n\n')}\n` });
  withChanges(
    lesson(t => t.replace(':::exercise funcao', ':::exercise dobro')),
    /repeated exercise id: "dobro"/
  );
  withChanges(build('Texto.', python, ex('um'), quiz(2)), /2 to 6 exercises \(it has 1\)/);
  withChanges(build('Texto.', python, ex('um'), ex('dois')), /exactly one :::quiz/);
  withChanges(build('Texto.', python, ex('um'), ex('dois'), quiz(1)), /at least 2 questions/);
  withChanges(build('Texto.', ex('um'), ex('dois'), quiz(2)), /at least one runnable example/);
  withChanges(build(ex('um'), 'Texto.', python, ex('dois'), quiz(2)), /must start with the explanation/);
  withChanges(
    build('Texto.', '```python invention\nx\n```', ex('um'), ex('dois'), quiz(2)),
    /unknown option after ```python: "invention"/
  );
  withChanges(
    {
      'courses/python/lessons/aula-em-breve.md': mini['courses/python/lessons/aula-em-breve.md'].replace(
        /planned-exercises:[\s\S]*?\n---/,
        '---'
      ),
    },
    /needs "planned-exercises"/
  );
});

test('extra exercises, error pages and guides: topic, file name and forbidden blocks', () => {
  withChanges({ 'exercises/topics.json': '[]' }, /must be a list of topics/);
  withChanges({ 'exercises/topics.json': '[{"title":"x"}]' }, /invalid or repeated topic/);
  withChanges(
    { 'exercises/facil-extra.md': mini['exercises/facil-extra.md'].replace('topic: condicoes', 'topic: outro') },
    /topic "outro" does not exist/
  );
  withChanges(
    {
      'exercises/facil-extra.md': `${mini['exercises/facil-extra.md']}\n:::end\n\nTexto fora.\n\n:::quiz\n? P\n+ a\n- b\n= x`,
    },
    /content outside the format/
  );
  withChanges({ 'guides/Nome Ruim.md': mini['guides/depois.md'] }, /invalid file name/);
  withChanges({ 'guides/depois.md': `${mini['guides/depois.md']}\n${exercise()}` }, /pages of guides do not accept/);
  withChanges(
    { 'guides/depois.md': mini['guides/depois.md'].replace(/(\n---\n)[\s\S]*$/, '$1\n:::faq\nQ: a\nA: b\n:::end\n') },
    /page without text/
  );
  writeContent('refusals', { 'errors/nameerror.md': mini['errors/nameerror.md'].replace('order: 1', 'order: 2') });
  assert.deepEqual(
    loadAll().errors.map(e => e.slug),
    ['nameerror', 'typeerror'],
    'a tie in the order is broken by the name'
  );
});

test('glossary: text or code before the first term, repeated term, short definition and missing file', () => {
  const com = text => {
    writeContent('refusals', { 'glossary.md': text });
    return loadGlossary();
  };
  const long = 'Uma definição comprida o bastante para passar na regra.';
  assert.throws(() => com('```python\nx\n```\n'), /code block before/);
  assert.throws(() => com(`introdução\n## A\n\n${long}`), /text before the first term/);
  assert.throws(() => com(`## A\n\n${long}\n\n## a\n\n${long}`), /repeated term: a/);
  assert.throws(() => com('## A\n\ncurta'), /too short/);
  assert.deepEqual(
    com(`\n## Zebra\n\n${long}\n\n## Árvore\n\n${long}`).map(t => t.term),
    ['Árvore', 'Zebra']
  );
  assert.deepEqual(com(null), []);
});
