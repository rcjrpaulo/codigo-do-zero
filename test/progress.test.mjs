import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  VERSION,
  APP,
  LIMITS,
  emptyProgress,
  isValidDate,
  validateProgress,
  recordExercise,
  recordQuiz,
  recordVisit,
  calculateStreak,
  courseSummary,
  validateDrafts,
  exportProgress,
  importProgress,
  mergeProgress,
  estimatedHours,
  cleanName,
  isExerciseId,
} from '../src/js/core/progress.js';

const COURSE_MAP = {
  course: 'Python do Zero',
  modules: [
    {
      id: 'm1',
      title: 'Um',
      lessons: [
        { slug: 'aula-a', title: 'A', minutes: 30, published: true, exercises: ['aula-a.um', 'aula-a.dois'] },
        { slug: 'aula-b', title: 'B', minutes: 45, published: true, exercises: ['aula-b.um'] },
      ],
    },
    {
      id: 'm2',
      title: 'Dois',
      lessons: [{ slug: 'aula-c', title: 'C', minutes: 60, published: false, exercises: [] }],
    },
  ],
};

test('isValidDate accepts only real dates in YYYY-MM-DD', () => {
  assert.equal(isValidDate('2026-12-30'), true);
  assert.equal(isValidDate('2028-02-29'), true);
  for (const bad of [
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
    assert.equal(isValidDate(bad), false, String(bad));
});

test('validateProgress returns a new object and discards what is invalid', () => {
  const raw = {
    v: VERSION,
    exercises: {
      'aula-a.um': { ok: true, tries: 2, date: '2026-12-29' },
      'aula-a.dois': { ok: 'yes', tries: 1 },
      '<img src=x onerror=alert(1)>': { ok: true, tries: 1, date: '2026-12-29' },
      'javascript:alert(1)': { ok: true },
      'aula-b.um': { ok: true, tries: -5, date: '<script>' },
      'x.y': null,
    },
    quizzes: { 'aula-a': '2026-12-29', 'aula b': '2026-12-29', 'aula-c': 'ontem' },
    days: ['2026-12-29', '2026-12-29', 'junk', 42, '2026-12-28', '<svg onload=alert(1)>'],
    last: '../../etc/passwd',
    extra: { any: 'thing' },
  };
  const r = validateProgress(raw);
  assert.equal(r.ok, true);
  assert.deepEqual(r.progress, {
    v: 2,
    exercises: {
      'aula-a.um': { ok: true, tries: 2, date: '2026-12-29' },
      'aula-b.um': { ok: true, tries: 0, date: null },
    },
    quizzes: { 'aula-a': '2026-12-29' },
    days: ['2026-12-28', '2026-12-29'],
    last: null,
  });
  assert.equal(r.discarded, 9);
  assert.notEqual(r.progress.exercises, raw.exercises);
});

test('validateProgress refuses wrong types and an unknown version', () => {
  for (const bad of [null, undefined, 'texto', 42, [], true, { v: 1 }, { v: '2' }, {}]) {
    const r = validateProgress(bad);
    assert.equal(r.ok, false);
    assert.deepEqual(r.progress, emptyProgress());
  }
});

test('__proto__, constructor and prototype never pollute objects', () => {
  const text =
    '{"app":"codigo-do-zero","progress":{"v":2,"__proto__":{"polluted":true},"exercises":{"__proto__":{"ok":true,"tries":1},"constructor.prototype":{"ok":true,"tries":1},"constructor":{"ok":true,"tries":1}},"quizzes":{"__proto__":"2026-12-29","constructor":"2026-12-29","prototype":"2026-12-29"},"days":[],"last":"__proto__"},"drafts":{"__proto__":"x","constructor":"y","aula-a.um":"print(1)"}}';
  const r = importProgress(text);
  assert.equal(r.ok, true);
  assert.deepEqual(Object.keys(r.progress.exercises), []);
  assert.deepEqual(Object.keys(r.progress.quizzes), []);
  assert.equal(r.progress.last, null);
  assert.deepEqual(r.drafts, { 'aula-a.um': 'print(1)' });
  assert.equal({}.polluted, undefined);
  assert.equal(Object.prototype.polluted, undefined);
  assert.equal(Object.getPrototypeOf(r.progress.exercises), Object.prototype);
  assert.equal(isExerciseId('__proto__'), false);
});

test('importProgress refuses a file that is not from the site, invalid JSON and a huge file', () => {
  assert.equal(importProgress('not json').ok, false);
  assert.equal(importProgress('{"app":"other-site","progress":{"v":2}}').ok, false);
  assert.equal(importProgress('{"app":"codigo-do-zero"}').ok, false);
  assert.equal(importProgress('[1,2,3]').ok, false);
  assert.equal(importProgress('null').ok, false);
  assert.equal(
    importProgress(`{"app":"codigo-do-zero","progress":{"v":2},"junk":"${'x'.repeat(LIMITS.fileSize)}"}`).ok,
    false
  );
  assert.equal(importProgress(12345).ok, false);
  assert.equal(importProgress('{"app":"codigo-do-zero","progress":{"v":99}}').ok, false);
});

test('exporting and importing make a round trip without losing anything', () => {
  let p = emptyProgress();
  p = recordExercise(p, 'aula-a.um', false, '2026-12-28');
  p = recordExercise(p, 'aula-a.um', true, '2026-12-29');
  p = recordQuiz(p, 'aula-a', '2026-12-29');
  p = recordVisit(p, 'aula-b');
  const text = exportProgress(p, new Date('2026-12-30T12:00:00Z'), {
    'aula-a.um': 'print("oi")',
    'invalid id': 'x',
  });
  const data = JSON.parse(text);
  assert.equal(data.app, APP);
  assert.deepEqual(Object.keys(data).sort(), ['app', 'drafts', 'exportedAt', 'progress']);
  const r = importProgress(text);
  assert.equal(r.ok, true);
  assert.equal(r.discarded, 0);
  assert.deepEqual(r.progress, p);
  assert.deepEqual(r.drafts, { 'aula-a.um': 'print("oi")' });
});

test('recordExercise counts attempts, keeps the date of the first pass and does not undo a success', () => {
  let p = recordExercise(emptyProgress(), 'aula-a.um', false, '2026-12-28');
  assert.deepEqual(p.exercises['aula-a.um'], { ok: false, tries: 1, date: null });
  assert.deepEqual(p.days, []);
  p = recordExercise(p, 'aula-a.um', true, '2026-12-29');
  assert.deepEqual(p.exercises['aula-a.um'], { ok: true, tries: 2, date: '2026-12-29' });
  p = recordExercise(p, 'aula-a.um', false, '2026-12-30');
  assert.equal(p.exercises['aula-a.um'].ok, true);
  assert.equal(p.exercises['aula-a.um'].date, '2026-12-29');
  assert.deepEqual(p.days, ['2026-12-29']);
  assert.deepEqual(recordExercise(emptyProgress(), '<script>', true, '2026-12-29'), emptyProgress());
});

test('day streak: the current one holds if the student studied today or yesterday', () => {
  const days = ['2026-12-20', '2026-12-21', '2026-12-22', '2026-12-28', '2026-12-29'];
  assert.deepEqual(calculateStreak(days, '2026-12-29'), { current: 2, best: 3, studiedToday: true, total: 5 });
  assert.deepEqual(calculateStreak(days, '2026-12-30'), { current: 2, best: 3, studiedToday: false, total: 5 });
  assert.equal(calculateStreak(days, '2026-12-31').current, 0);
  assert.deepEqual(calculateStreak([], '2026-12-30'), { current: 0, best: 0, studiedToday: false, total: 0 });
  assert.equal(calculateStreak(['2026-12-31', '2027-01-01'], '2027-01-01').current, 2);
  assert.equal(calculateStreak(['2028-02-28', '2028-02-29', '2028-03-01'], '2028-03-01').current, 3);
  assert.equal(calculateStreak(['junk', null, '2026-12-30'], '2026-12-30').current, 1);
});

test('courseSummary: a lesson completes with all of its exercises; a skeleton does not count; certificate only at the end', () => {
  let p = emptyProgress();
  let r = courseSummary(p, COURSE_MAP);
  assert.equal(r.publishedLessons, 2);
  assert.equal(r.totalExercises, 3);
  assert.equal(r.percent, 0);
  assert.equal(r.next, 'aula-a');
  assert.equal(r.complete, false);
  p = recordExercise(p, 'aula-a.um', true, '2026-12-29');
  p = recordExercise(p, 'aula-a.dois', true, '2026-12-29');
  r = courseSummary(p, COURSE_MAP);
  assert.equal(r.completedLessons, 1);
  assert.equal(r.percent, 66);
  assert.equal(r.completedMinutes, 30);
  assert.equal(r.next, 'aula-b');
  p = recordExercise(p, 'aula-b.um', true, '2026-12-30');
  r = courseSummary(p, COURSE_MAP);
  assert.equal(r.complete, true);
  assert.equal(r.completedMinutes, 75);
  assert.equal(estimatedHours(r.completedMinutes), 1);
  assert.equal(courseSummary(p, null).complete, false);
  assert.equal(courseSummary(p, { modules: [] }).complete, false);
});

test('mergeProgress keeps the successes of both sides', () => {
  const a = recordExercise(emptyProgress(), 'aula-a.um', true, '2026-12-20');
  let b = recordExercise(emptyProgress(), 'aula-a.um', false, '2026-12-25');
  b = recordExercise(b, 'aula-b.um', true, '2026-12-25');
  const j = mergeProgress(a, b);
  assert.equal(j.exercises['aula-a.um'].ok, true);
  assert.equal(j.exercises['aula-a.um'].date, '2026-12-20');
  assert.equal(j.exercises['aula-b.um'].ok, true);
  assert.deepEqual(j.days, ['2026-12-20', '2026-12-25']);
  assert.deepEqual(mergeProgress('junk', { v: 99 }), emptyProgress());
});

test('drafts: only valid ids and text within the limit', () => {
  assert.deepEqual(
    validateDrafts({
      'aula-a.um': 'x = 1',
      'free.editor': '<img src=x onerror=alert(1)>',
      bad: 'x',
      'a.b': 42,
      'c.d': 'y'.repeat(LIMITS.draftSize + 1),
    }),
    { 'aula-a.um': 'x = 1', 'free.editor': '<img src=x onerror=alert(1)>' }
  );
  assert.deepEqual(validateDrafts(null), {});
  assert.deepEqual(validateDrafts(['a']), {});
});

test('cleanName removes line breaks and tag signs and limits the size; estimatedHours rounds down', () => {
  assert.equal(cleanName('  Maria   da\nSilva  '), 'Maria da Silva');
  assert.equal(cleanName('<img src=x onerror=alert(1)>'), 'img src=x onerror=alert(1)');
  assert.equal(cleanName('a'.repeat(200)).length, 60);
  assert.equal(cleanName(null), '');
  assert.equal(estimatedHours(0), 0);
  assert.equal(estimatedHours(59), 1);
  assert.equal(estimatedHours(179), 2);
  assert.equal(estimatedHours(NaN), 0);
});

test('limits: huge progress and drafts are cut, invalid dates do not get in', () => {
  const many = Object.fromEntries(Array.from({ length: LIMITS.drafts + 5 }, (_, i) => [`a.b${i}`, 'x']));
  assert.equal(Object.keys(validateDrafts(many)).length, LIMITS.drafts);
  const p = recordExercise(emptyProgress(), 'a.b', true, 'hoje');
  assert.deepEqual([p.exercises['a.b'], p.days], [{ ok: true, tries: 1, date: null }, []]);
  assert.deepEqual(recordQuiz(emptyProgress(), 'aula', 'hoje'), emptyProgress());
  assert.deepEqual(
    recordQuiz(recordQuiz(emptyProgress(), 'aula', '2026-12-29'), 'aula', '2026-12-30').quizzes,
    { aula: '2026-12-29' },
    'the quiz date is the one of the first time'
  );
  assert.equal(calculateStreak(null, '2026-12-30').total, 0);
  assert.equal(calculateStreak(['2026-12-30'], 'hoje').current, 0);
});

test('continue: goes back to the last visited lesson if it is pending; otherwise, to the first pending one', () => {
  const lesson = slug => ({ slug, title: slug, published: true, minutes: 5, exercises: [`${slug}.um`] });
  const courseMap = {
    course: 'C',
    modules: [{ id: 'm', title: 'M', lessons: [lesson('a'), lesson('b'), lesson('c')] }],
  };
  const visitedC = recordVisit(emptyProgress(), 'c');
  assert.equal(courseSummary(visitedC, courseMap).next, 'a');
  assert.equal(courseSummary(visitedC, courseMap).resume, 'c');
  const completedC = recordExercise(visitedC, 'c.um', true, '2026-12-29');
  assert.equal(courseSummary(completedC, courseMap).resume, 'a');
});

test('courseSummary copes with an incomplete map; mergeProgress uses the oldest quiz and adds up successes without a date', () => {
  const p = recordExercise(emptyProgress(), 'a.b', true, '2026-12-29');
  const r = courseSummary(p, {
    modules: [{ id: 'vazio' }, { id: 'm', lessons: [{ slug: 'sem-exercicio' }, { slug: 'a', exercises: ['a.b'] }] }],
  });
  assert.deepEqual(
    [r.publishedLessons, r.completedLessons, r.totalMinutes, r.completedMinutes, r.next],
    [2, 1, 0, 0, 'sem-exercicio']
  );
  const a = {
    v: 2,
    exercises: { 'a.b': { ok: false, tries: 3, date: null } },
    quizzes: { q: '2026-12-10', only: '2026-12-01' },
  };
  const b = {
    v: 2,
    exercises: { 'a.b': { ok: true, tries: 1, date: null } },
    quizzes: { q: '2026-12-05' },
    last: 'aula-b',
  };
  const j = mergeProgress(a, b);
  assert.deepEqual(j.exercises['a.b'], { ok: true, tries: 3, date: null });
  assert.deepEqual(j.quizzes, { q: '2026-12-05', only: '2026-12-01' });
  assert.deepEqual(mergeProgress(b, a).quizzes, j.quizzes);
  assert.equal(j.last, 'aula-b');
});
