// Screens that do not run code: course map, home, lesson, my progress, quiz, certificate and site.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { openPage, settle, waitUntil, jsonFetch } from './support/browser.mjs';
import { buildSite, ENABLED } from './support/mini-site.mjs';
import { localDate } from '../src/js/core/progress.js';

const site = buildSite('pages', { config: { pixKey: ENABLED.pixKey, ga4Id: ENABLED.ga4Id } });
assert.equal(site.code, 0, site.text);
const COURSE_MAP = JSON.parse(site.read(`assets/v-${/version ([0-9a-f]{10})/.exec(site.text)[1]}/data/course.json`));
const ALL = ['erros-sao-normais.dobro', 'erros-sao-normais.funcao', 'segunda-aula.arquivo', 'segunda-aula.ultimo'];
const TODAY = localDate();
const day = n => {
  const d = new Date();
  d.setHours(12);
  d.setDate(d.getDate() + n);
  return localDate(d);
};
const progress = (ids, extra = {}) => ({
  'cdz:progress': JSON.stringify({
    v: 2,
    exercises: Object.fromEntries(ids.map(id => [id, { ok: true, tries: 1, date: '2026-12-29' }])),
    days: [],
    ...extra,
  }),
});

async function open(path, module, { fetch = jsonFetch(COURSE_MAP), init = m => m.init(), ...opts } = {}) {
  const pg = openPage(path.startsWith('<') ? path : site.page(path), { fetch, ...opts });
  await init(await pg.importModule(module));
  await settle();
  return pg;
}
const text = (pg, s) => pg.$(s).textContent;

// ---------- progress-ui ----------
test('course map: without progress invites the student to start; with progress shows the state of each lesson', async () => {
  const fresh = await open('python', 'progress-ui.js');
  assert.equal(text(fresh, '[data-map="percent"]'), '');
  assert.match(text(fresh, '[data-map="sentence"]'), /guardado neste aparelho/);
  assert.equal(text(fresh, '[data-map="continue"]'), 'Começar pela primeira aula');

  const pg = await open('python', 'progress-ui.js', { saved: progress(ALL.slice(0, 3), { days: [day(-1), TODAY] }) });
  assert.ok(pg.$('[data-lesson="erros-sao-normais"]').classList.contains('completed'));
  assert.equal(text(pg, '[data-lesson="segunda-aula"] [data-state]'), '1 de 2');
  assert.ok(pg.$('[data-lesson="segunda-aula"]').classList.contains('started'));
  assert.equal(pg.$('[data-map="bar"]').value, 75);
  assert.equal(
    text(pg, '[data-map="sentence"]'),
    '1 aula concluída de 2 e 3 exercícios resolvidos de 4. Sequência: 2 dias seguidos.'
  );
  assert.equal(pg.$('[data-map="continue"]').getAttribute('href'), '/codigo-do-zero/python/segunda-aula/');

  const end = await open('python', 'progress-ui.js', { saved: progress(ALL, { days: [day(-2), day(-1)] }) });
  assert.match(
    text(end, '[data-map="sentence"]'),
    /2 aulas concluídas.*2 dias seguidos \(estude hoje para não perder\)/
  );
  assert.equal(end.$('[data-map="continue"]').getAttribute('href'), '/codigo-do-zero/certificado/');
});

test('course map: updates when the progress changes in this tab or in another one, and ignores other sites', async () => {
  const pg = await open('python', 'progress-ui.js');
  const changeFromOutside = async key => {
    pg.window.dispatchEvent(new pg.window.StorageEvent('storage', { key }));
    await settle();
  };
  pg.window.localStorage.setItem('cdz:progress', progress(ALL.slice(0, 1))['cdz:progress']);
  await changeFromOutside('other-site:x');
  assert.equal(text(pg, '[data-map="percent"]'), '');
  await changeFromOutside('cdz:progress');
  assert.equal(text(pg, '[data-map="percent"]'), '25%');
  pg.window.localStorage.clear();
  await changeFromOutside(null);
  assert.equal(text(pg, '[data-map="percent"]'), '');
});

test('home: who has already started gets "Continuar"; who has finished, the certificate', async () => {
  const path = '.';
  const fresh = await open(path, 'progress-ui.js');
  assert.equal(text(fresh, '[data-continue-href]'), 'Começar a primeira aula');
  assert.equal(fresh.$('[data-continue-notice]').hidden, true);
  const middle = await open(path, 'progress-ui.js', { saved: progress(ALL.slice(0, 2), { days: [TODAY] }) });
  assert.equal(middle.$('[data-continue-href]').getAttribute('href'), '/codigo-do-zero/python/segunda-aula/');
  assert.equal(
    text(middle, '[data-continue-notice]'),
    'Próxima aula: Segunda aula. 50% do curso feito. Você já estudou hoje.'
  );
  const end = await open(path, 'progress-ui.js', { saved: progress(ALL) });
  assert.equal(text(end, '[data-continue-href]'), 'Gerar meu certificado');
  assert.equal(text(end, '[data-continue-notice]'), 'Você concluiu todas as aulas publicadas. 100% do curso feito.');
});

test('lesson: records the visit and shows whether it is started, completed or whether the course is over', async () => {
  const fresh = await open('python/erros-sao-normais', 'progress-ui.js');
  assert.equal(fresh.saved('cdz:progress').last, 'erros-sao-normais');
  assert.match(text(fresh, '[data-lesson-sentence]'), /Resolva os exercícios/);
  assert.equal(fresh.$('[data-lesson-state]').hidden, true);
  const cases = [
    [ALL.slice(0, 1), /resolveu 1 de 2 exercícios/, true],
    [ALL.slice(0, 2), /Pode seguir para a próxima/, false],
    [ALL, /certificado está liberado/, false],
  ];
  for (const [ids, sentence, hidden] of cases) {
    const pg = await open('python/erros-sao-normais', 'progress-ui.js', { saved: progress(ids) });
    assert.match(text(pg, '[data-lesson-sentence]'), sentence);
    assert.equal(pg.$('[data-lesson-state]').hidden, hidden);
  }
});

test('extra exercises: list and page show "resolvido"', async () => {
  const list = await open('exercicios-de-python-resolvidos', 'progress-ui.js', {
    saved: progress(['extra.facil-extra']),
  });
  assert.equal(text(list, '[data-extra="extra.facil-extra"] [data-state]'), 'resolvido');
  assert.equal(text(list, '[data-extra="extra.dobro-extra"] [data-state]'), '');
  const page = await open('exercicios-de-python-resolvidos/facil-extra', 'progress-ui.js', {
    saved: progress(['extra.facil-extra']),
  });
  assert.equal(page.$('[data-extra-state]').hidden, false);
});

test('progress-ui: a partial page or one without the course map does not break', async () => {
  const withoutMap = await open('python', 'progress-ui.js', {
    fetch: async () => {
      throw new Error('no network');
    },
    saved: progress(ALL),
  });
  assert.equal(text(withoutMap, '[data-map="percent"]'), '');
  const partial = await open(
    '<html><body><div data-map-page><li data-lesson="segunda-aula"></li></div><article data-lesson="removed-lesson"></article><a data-continue-href>x</a><li data-extra="extra.x"></li></body></html>',
    'progress-ui.js',
    { saved: progress(ALL.slice(2)) }
  );
  assert.ok(partial.$('[data-map-page] li').classList.contains('completed'));
  assert.equal(partial.$('[data-continue-href]').getAttribute('href'), '/python/erros-sao-normais/');
  const articleOnly = await open(
    '<html><body><article data-lesson="segunda-aula"></article></body></html>',
    'progress-ui.js'
  );
  assert.equal(articleOnly.saved('cdz:progress').last, 'segunda-aula');
});

test('data saved by the previous version of the site shows up on the course map and can be erased', async () => {
  const old = id => `"${id}":{"ok":true,"t":1,"em":"2026-12-29"}`;
  const saved = {
    'cdz:progresso': `{"v":1,"exercicios":{${ALL.slice(0, 2).map(old).join(',')}},"quizzes":{},"dias":[],"ultima":null}`,
    'cdz:consentimento': 'not understood',
  };
  const pg = await open('python', 'progress-ui.js', { saved });
  assert.equal(text(pg, '[data-map="percent"]'), '50%');
  assert.equal(pg.window.localStorage.getItem('cdz:progresso'), null);
  const erased = await openProgress({ saved });
  erased.click('[data-erase-yes]');
  assert.equal(erased.window.localStorage.length, 0, 'an old key that could not be migrated is erased too');
});

// ---------- course map ----------
test('course.json: a strange format is refused and bad fields get a default value', async () => {
  const load = async (data, ok) => {
    const pg = openPage('<html></html>', { fetch: jsonFetch(data, ok) });
    return (await pg.importModule('course-map.js')).loadCourseMap();
  };
  assert.equal(await load(COURSE_MAP, false), null);
  const lesson = { slug: 'a', title: 'A' };
  for (const bad of [
    null,
    'text',
    {},
    { modules: [null] },
    { modules: [{ id: 1, title: 'x', lessons: [] }] },
    { modules: [{ id: 'm', title: 2, lessons: [] }] },
    { modules: [{ id: 'm', title: 'M' }] },
    { modules: [{ id: 'm', title: 'M', lessons: [null] }] },
    { modules: [{ id: 'm', title: 'M', lessons: [{ slug: 'a' }] }] },
  ]) {
    assert.equal(await load(bad), null, JSON.stringify(bad));
  }
  assert.deepEqual(
    await load({
      modules: [
        {
          id: 'm',
          title: 'M',
          lessons: [
            { ...lesson, minutes: 'x', published: 'yes' },
            { ...lesson, minutes: 5, published: true, exercises: ['a.b', 3] },
          ],
        },
      ],
      extras: ['extra.a', null],
    }),
    {
      course: 'Python do Zero',
      extras: ['extra.a'],
      modules: [
        {
          id: 'm',
          title: 'M',
          lessons: [
            { ...lesson, minutes: 0, published: false, exercises: [] },
            { ...lesson, minutes: 5, published: true, exercises: ['a.b'] },
          ],
        },
      ],
    }
  );
  let requests = 0;
  const pg = openPage('<html data-assets="/base/"></html>', {
    fetch: async url => {
      requests += 1;
      assert.equal(url, '/base/data/course.json');
      return jsonFetch({ modules: [] })();
    },
  });
  const { loadCourseMap } = await pg.importModule('course-map.js');
  assert.deepEqual((await Promise.all([loadCourseMap(), loadCourseMap()]))[0].extras, []);
  assert.equal(requests, 1, 'the map is downloaded only once');
});

// ---------- my progress ----------
const initData = m => {
  m.initErase();
  m.initProgress();
};
const openProgress = opts => open('progresso', 'my-data.js', { init: initData, ...opts });

test('my progress: numbers, sentence and button change as the student moves forward', async () => {
  const cases = [
    [{}, '0%', /ainda não resolveu nenhum/, 'Começar pela primeira aula', /Há 4 esperando/],
    [progress(ALL.slice(0, 1), { days: [TODAY] }), '25%', /já estudou hoje/, 'Continuar de onde parei', /Há 4/],
    [
      progress(ALL.slice(0, 1), { days: [day(-1)] }),
      '25%',
      /manter a sua sequência/,
      'Continuar de onde parei',
      /Há 4/,
    ],
    [progress(ALL.slice(0, 1), { days: [day(-9)] }), '25%', /Bom ter você de volta/, 'Continuar de onde parei', /Há 4/],
    [
      progress([...ALL, 'extra.facil-extra']),
      '100%',
      /certificado está liberado/,
      'Gerar meu certificado',
      /resolveu 1 de 4 exercícios extras/,
    ],
  ];
  for (const [saved, pct, sentence, button, extras] of cases) {
    const pg = await openProgress({ saved });
    assert.equal(text(pg, '[data-p="percent"]'), pct);
    assert.match(text(pg, '[data-p="sentence"]'), sentence);
    assert.equal(text(pg, '[data-p="continue"]'), button);
    assert.match(text(pg, '[data-p="extras"]'), extras);
  }
});

test('my progress: exports a file with progress and drafts', async t => {
  const pg = await openProgress({
    saved: { ...progress(ALL.slice(0, 1)), 'cdz:draft:free.editor': 'print(1)' },
  });
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const revoked = [];
  URL.revokeObjectURL = u => revoked.push(u);
  pg.click('[data-export]');
  t.mock.timers.tick(5000);
  t.mock.timers.reset();
  assert.deepEqual(revoked, ['blob:test']);
  assert.match(pg.downloaded[0].name, /^codigo-do-zero-progresso-\d{4}-\d{2}-\d{2}\.json$/);
  const data = JSON.parse(await pg.downloaded[0].blob.text());
  assert.equal(data.progress.exercises['erros-sao-normais.dobro'].ok, true);
  assert.deepEqual(data.drafts, { 'free.editor': 'print(1)' });
  assert.equal(pg.$('a[download]'), null, 'the temporary link leaves the page');
});

test('my progress: an import adds to what already exists, without replacing a local draft', async () => {
  const pg = await openProgress({ saved: { ...progress(ALL.slice(0, 1)), 'cdz:draft:a.local': 'mine' } });
  const importModule = async file => {
    const input = pg.$('[data-import]');
    Object.defineProperty(input, 'files', { value: file ? [file] : [], configurable: true });
    input.dispatchEvent(new pg.window.Event('change'));
    await settle(2);
    return text(pg, '[data-file-status]');
  };
  const file = data => ({
    size: 10,
    text: async () => (typeof data === 'string' ? data : JSON.stringify(data)),
  });
  const item = { ok: true, tries: 1, date: '2026-12-01' };
  assert.equal(await importModule(null), '');
  assert.match(await importModule({ size: 5e6 }), /grande demais/);
  assert.match(
    await importModule({
      size: 1,
      text: async () => {
        throw new Error('lido');
      },
    }),
    /Não foi possível ler/
  );
  assert.match(
    await importModule(file('<script>alert(1)</script>')),
    /Importação recusada: O arquivo não está no formato/
  );
  assert.equal(
    await importModule(
      file({
        app: 'codigo-do-zero',
        progress: { v: 2, exercises: { 'segunda-aula.ultimo': item, '<img src=x>': item } },
        drafts: { 'a.local': 'from the file', 'b.novo': 'x' },
      })
    ),
    'Importação concluída: 1 exercício no arquivo e 1 rascunho. 1 item inválido foi ignorado.'
  );
  assert.equal(pg.window.localStorage.getItem('cdz:draft:a.local'), 'mine');
  assert.equal(pg.window.localStorage.getItem('cdz:draft:b.novo'), 'x');
  assert.equal(text(pg, '[data-p="percent"]'), '50%', 'the screen updates by itself');
  assert.equal(
    await importModule(
      file({
        app: 'codigo-do-zero',
        progress: { v: 2, exercises: { 'c.um': item, 'c.dois': item, x: 1, y: 2 } },
        drafts: { 'c.a': '1', 'c.b': '2' },
      })
    ),
    'Importação concluída: 2 exercícios no arquivo e 2 rascunhos. 2 itens inválidos foram ignorados.'
  );
  assert.equal(
    await importModule(file({ app: 'codigo-do-zero', progress: { v: 2 } })),
    'Importação concluída: 0 exercícios no arquivo.'
  );
});

test('erase my data: asks for confirmation, cancels, erases only what belongs to the site and tells when there is nothing', async () => {
  const pg = await openProgress({ saved: { ...progress(ALL), 'other-site:x': '1' } });
  pg.click('[data-erase]');
  assert.equal(pg.$('[data-confirm]').hidden, false);
  assert.equal(pg.document.activeElement, pg.$('[data-erase-no]'));
  pg.click('[data-erase-no]');
  assert.equal(pg.$('[data-confirm]').hidden, true);
  assert.ok(pg.saved('cdz:progress'));
  pg.click('[data-erase]');
  pg.click('[data-erase-yes]');
  await settle();
  assert.match(text(pg, '[data-erase-status]'), /foi apagado/);
  assert.deepEqual(Object.keys(pg.window.localStorage), ['other-site:x']);
  assert.equal(text(pg, '[data-p="percent"]'), '0%');
  pg.click('[data-erase-yes]');
  assert.match(text(pg, '[data-erase-status]'), /Não havia nada guardado/);
});

test('my progress: without the course map or on a page without the panel, nothing breaks', async () => {
  const offline = await openProgress({ fetch: jsonFetch(null, false), saved: progress(ALL) });
  assert.notEqual(text(offline, '[data-p="percent"]'), '100%');
  const other = await open('privacidade', 'my-data.js', { init: initData });
  assert.equal(other.$('[data-progress-page]'), null);
  other.click('[data-erase]');
  assert.equal(other.$('[data-confirm]').hidden, false, 'the erase button also works on the privacy policy');
  const partial = await open(
    '<html><body><div data-progress-page><p data-file-status></p><button data-export></button><input data-import></div></body></html>',
    'my-data.js',
    { init: initData }
  );
  assert.equal(partial.document.body.textContent, '');
});

// ---------- quiz ----------
test('quiz: requires a choice, explains the right answer, allows another try and saves when everything is right', async () => {
  const pg = await open('python/erros-sao-normais', 'quiz.js');
  const [p1, p2] = pg.$$('.quiz-question');
  const respond = (p, value) => {
    if (value !== null) p.querySelector(`input[value="${value}"]`).checked = true;
    p.querySelector('button').click();
    return p.querySelector('.quiz-feedback').textContent;
  };
  const answer = p1.querySelector('.quiz-answer');
  assert.equal(answer.hidden, true);
  assert.equal(respond(p1, null), 'Escolha uma das opções.');
  assert.match(respond(p1, 0), /Ainda não/);
  assert.ok(p1.classList.contains('wrong'));
  assert.equal(text(pg, '.quiz-summary'), '0 de 2 certas.');
  assert.equal(respond(p1, 1), 'Certo!');
  assert.deepEqual([answer.hidden, answer.open], [false, true]);
  assert.equal(text(pg, '.quiz-summary'), '1 de 2 certas.');
  respond(p1, 0);
  assert.equal(answer.hidden, true);
  respond(p1, 1);
  respond(p2, 0);
  assert.match(text(pg, '.quiz-summary'), /Quiz concluído/);
  assert.equal(pg.saved('cdz:progress').quizzes['erros-sao-normais'], TODAY);
});

test('a quiz without the explanation block keeps working', async () => {
  const pg = await open(
    '<html><body><section data-quiz="a"><div class="quiz-question" data-correct="1"><input type="radio" value="0" checked><input type="radio" value="1"><p class="quiz-feedback" hidden></p></div></section></body></html>',
    'quiz.js'
  );
  pg.click('button');
  assert.ok(pg.$('.quiz-question').classList.contains('wrong'));
  pg.$('input[value="0"]').checked = false;
  pg.$('input[value="1"]').checked = true;
  pg.click('button');
  assert.ok(pg.$('.quiz-question').classList.contains('correct'));
});

// ---------- certificate ----------
const send = (pg, name) => {
  pg.$('#cert-name').value = name;
  pg.$('[data-cert="form"]').dispatchEvent(new pg.window.Event('submit', { cancelable: true }));
};

test('certificate: only unlocks with the complete course', async () => {
  const pg = await open('certificado', 'certificate.js', { saved: progress(ALL.slice(0, 1)) });
  assert.equal(text(pg, '[data-cert="state"]'), 'Você concluiu 0 de 2 aulas (1 de 4 exercícios).');
  assert.equal(pg.$('[data-cert="form"]').hidden, true);
  send(pg, 'Maria');
  assert.equal(pg.canvas, null, 'a forced form does not generate a certificate');
  pg.click('[data-cert="download"]');
  assert.equal(pg.downloaded.length, 0);
  pg.window.localStorage.setItem('cdz:progress', progress(ALL)['cdz:progress']);
  pg.document.dispatchEvent(new pg.window.CustomEvent('cdz:progress'));
  assert.equal(pg.$('[data-cert="form"]').hidden, false);
});

test('certificate: the name gets in only as text, with the date and the hours of what was done', async t => {
  const pg = await open('certificado', 'certificate.js', { saved: progress(ALL) });
  send(pg, ' M ');
  assert.match(text(pg, '[data-cert="state"]'), /Digite o nome/);
  assert.equal(pg.canvas, null);
  send(pg, '<b>Maria</b>   da Silva');
  const drawn = pg.canvas.texts.map(x => x.text);
  assert.ok(drawn.includes('b Maria /b da Silva'), drawn.join('|'));
  assert.ok(drawn.includes('Carga horária estimada: 1 hora'));
  assert.ok(drawn.includes('Concluído em 29 de dezembro de 2026'));
  assert.ok(drawn.includes('rcjrpaulo.github.io/codigo-do-zero/python/'));
  assert.equal(pg.$('[data-cert="result"]').hidden, false);
  assert.match(pg.$('[data-cert="image"]').alt, /em nome de b Maria \/b da Silva/);
  assert.equal(pg.window.localStorage.getItem('cdz:name'), 'b Maria /b da Silva');
  t.mock.timers.enable({ apis: ['setTimeout'] });
  pg.click('[data-cert="download"]');
  t.mock.timers.tick(5000);
  t.mock.timers.reset();
  assert.equal(pg.downloaded[0].name, 'certificado-python-do-zero.png');
  assert.equal(await pg.downloaded[0].blob.text(), 'test image');
  pg.click('[data-cert="print"]');
  assert.equal(pg.prints, 1);
  send(pg, ' M ');
  pg.click('[data-cert="download"]');
  assert.equal(pg.downloaded.length, 2, 'a refused name does not erase the certificate already generated');
});

test('certificate: a long name shrinks the font; more than one hour goes in the plural; without a date it uses today', async () => {
  const pg = await open('certificado', 'certificate.js', {
    fetch: jsonFetch({
      ...COURSE_MAP,
      modules: COURSE_MAP.modules.map(m => ({ ...m, lessons: m.lessons.map(a => ({ ...a, minutes: 90 })) })),
    }),
    saved: {
      'cdz:name': 'Ana',
      'cdz:progress': JSON.stringify({
        v: 2,
        exercises: Object.fromEntries(ALL.map(id => [id, { ok: true, tries: 1, date: null }])),
      }),
    },
  });
  const { longDate } = await pg.importModule('certificate.js');
  assert.equal(pg.$('#cert-name').value, 'Ana', 'remembers the name');
  send(pg, 'W'.repeat(60));
  const name = pg.canvas.texts.find(x => x.text.startsWith('WWW'));
  const size = Number(/(\d+)px/.exec(name.font)[1]);
  assert.ok(size < 84 && size >= 36, name.font);
  assert.ok(pg.canvas.texts.some(x => x.text === 'Carga horária estimada: 3 horas'));
  assert.ok(pg.canvas.texts.some(x => x.text === `Concluído em ${longDate(TODAY)}`));
});

test('certificate: shares only the course link and has a fallback without share or clipboard', async () => {
  const pg = await open('certificado', 'certificate.js', {
    saved: { ...progress(ALL), 'cdz:name': 'Maria Secreta' },
  });
  const share = async () => {
    pg.click('[data-cert="share"]');
    await settle();
    return text(pg, '[data-cert="status"]');
  };
  const nav = (name, value) => Object.defineProperty(pg.window.navigator, name, { value, configurable: true });
  assert.equal(await share(), 'Copie o link do curso: https://rcjrpaulo.github.io/codigo-do-zero/python/');
  const copied = [];
  nav('clipboard', {
    writeText: async t => {
      copied.push(t);
    },
  });
  assert.match(await share(), /copiados/);
  assert.equal(
    copied[0],
    'Concluí o curso gratuito Python do Zero, do Código do Zero. https://rcjrpaulo.github.io/codigo-do-zero/python/'
  );
  const sent = [];
  nav('share', async d => {
    sent.push(d);
  });
  assert.equal(await share(), '');
  assert.ok(!JSON.stringify(sent).includes('Maria'), 'the name does not go in the share');
  nav('share', async () => {
    throw Object.assign(new Error('x'), { name: 'AbortError' });
  });
  await share();
  assert.equal(copied.length, 1, 'canceling does not copy anything');
  nav('share', async () => {
    throw new Error('failed');
  });
  await share();
  assert.equal(copied.length, 2);
});

test('certificate: without the course map it warns; on another page it does nothing; without data on the page it uses the address', async () => {
  const withoutMap = await open('certificado', 'certificate.js', { fetch: jsonFetch(null, false) });
  assert.match(text(withoutMap, '[data-cert="state"]'), /Recarregue a página/);
  const other = await open('sobre', 'certificate.js');
  assert.equal(other.canvas, null);
  const html = site
    .page('certificado')
    .replace(/ data-course-url="[^"]*"/, '')
    .replace(/ data-brand="[^"]*"/, '')
    .replace(/data-base="[^"]*"/, '');
  const pg = await open(html, 'certificate.js');
  pg.click('[data-cert="share"]');
  await settle();
  assert.equal(text(pg, '[data-cert="status"]'), 'Copie o link do curso: https://rcjrpaulo.github.io/python/');
});

// ---------- site.js ----------
const openSite = (html, opts) => open(html, 'site.js', { init: () => {}, ...opts });

test('site.js loads on each page only the parts it uses', async () => {
  const lesson = await openSite('python/erros-sao-normais');
  await waitUntil(
    () => lesson.$('.lab-ready') && lesson.$('.quiz-summary') && lesson.window.localStorage.length,
    'the lesson to be ready'
  );
  assert.ok(lesson.document.documentElement.classList.contains('js'));
  assert.equal(lesson.externalScripts().length, 0);
  const progressPg = await openSite('progresso', { saved: progress(ALL) });
  await waitUntil(() => text(progressPg, '[data-p="percent"]') === '100%', 'the progress');
  const cert = await openSite('certificado');
  await waitUntil(() => /Você concluiu 0/.test(text(cert, '[data-cert="state"]')), 'the certificate');
  const ads = await openSite('<html data-ga="G-ABCDE12345"><body></body></html>');
  await waitUntil(() => ads.$('.consent'), 'the privacy notice');
  assert.deepEqual(ads.externalScripts(), []);
});

test('site.js: a failure in one part goes to the console and does not take the rest down', async t => {
  const errors = t.mock.method(console, 'error', () => {});
  await openSite('<html><body><div data-erase-data></div></body></html>');
  await waitUntil(() => errors.mock.callCount() > 0, 'the error in the console');
  assert.match(String(errors.mock.calls[0].arguments[0]), /TypeError/);
});

test('site.js: button that copies the Pix key, with a notice when the browser does not allow it', async () => {
  const pg = await openSite('sobre');
  pg.click('[data-copy]');
  await settle();
  assert.equal(text(pg, '.copied'), 'Selecione e copie a chave manualmente.');
  const copied = [];
  Object.defineProperty(pg.window.navigator, 'clipboard', { value: { writeText: async x => copied.push(x) } });
  pg.click('[data-copy]');
  await settle();
  assert.deepEqual([copied, text(pg, '.copied')], [[ENABLED.pixKey], 'Copiado.']);
  const loose = await openSite(
    '<html><body><p><button data-copy="#missing">a</button></p><p><button data-copy="#x" id="b">b</button></p><i id="x">1</i></body></html>'
  );
  Object.defineProperty(loose.window.navigator, 'clipboard', {
    value: {
      writeText: async x => {
        copied.push(x);
        if (copied.length > 2) throw new Error('denied');
      },
    },
  });
  loose.click('[data-copy="#missing"]');
  await settle();
  assert.equal(copied.length, 1);
  loose.click('#b');
  loose.click('#b');
  await settle();
  assert.equal(copied.length, 3);
});

test('site.js: a table only receives keyboard focus when it really scrolls', async () => {
  const html = '<html><body><div class="scrollable-table" tabindex="0"></div></body></html>';
  assert.equal((await openSite(html)).$('.scrollable-table').hasAttribute('tabindex'), false);
  const pg = openPage(html);
  Object.defineProperty(pg.$('.scrollable-table'), 'scrollWidth', { value: 500 });
  await pg.importModule('site.js');
  assert.equal(pg.$('.scrollable-table').getAttribute('tabindex'), '0');
});
