// What people saved before the keys and fields were renamed to English must still be there afterwards.
// The literal values below were written by the previous version of the site: do not "update" them.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { migrateStorage } from '../src/js/storage-migration.js';
import { importProgress } from '../src/js/core/progress.js';

const OLD_PROGRESS =
  '{"v":1,"exercicios":{"seu-primeiro-programa.ola-mundo":{"ok":true,"t":2,"em":"2026-12-29"},"extra.par-ou-impar":{"ok":false,"t":1,"em":null}},"quizzes":{"seu-primeiro-programa":"2026-12-30"},"dias":["2026-12-29","2026-12-30"],"ultima":"seu-primeiro-programa"}';
const OLD_CONSENT = '{"v":1,"anuncios":false,"estatisticas":true,"em":"2026-12-30T12:00:00.000Z"}';
const OLD_EXPORT = `{"app":"codigo-do-zero","exportadoEm":"2026-12-30T12:00:00.000Z","progresso":${OLD_PROGRESS},"rascunhos":{"seu-primeiro-programa.ola-mundo":"print(\\"oi\\")","livre.editor":"x = 1"}}`;

const NEW_PROGRESS = {
  v: 2,
  exercises: {
    'seu-primeiro-programa.ola-mundo': { ok: true, tries: 2, date: '2026-12-29' },
    'extra.par-ou-impar': { ok: false, tries: 1, date: null },
  },
  quizzes: { 'seu-primeiro-programa': '2026-12-30' },
  days: ['2026-12-29', '2026-12-30'],
  last: 'seu-primeiro-programa',
};

function fakeStorage(initial) {
  const entries = new Map(Object.entries(initial));
  return {
    get length() {
      return entries.size;
    },
    key: i => [...entries.keys()][i] ?? null,
    getItem: k => entries.get(k) ?? null,
    setItem: (k, v) => entries.set(k, v),
    removeItem: k => entries.delete(k),
    all: () => Object.fromEntries(entries),
  };
}

const migrate = initial => {
  const storage = fakeStorage(initial);
  migrateStorage(storage);
  return storage.all();
};

test('migration: progress, name, consent and drafts move to the new keys and the old ones leave', () => {
  const storage = fakeStorage({
    'cdz:progresso': OLD_PROGRESS,
    'cdz:nome': 'Maria da Silva',
    'cdz:consentimento': OLD_CONSENT,
    'cdz:rascunho:seu-primeiro-programa.ola-mundo': 'print("<b>oi</b>")',
    'cdz:rascunho:livre.editor': 'x = 1',
    'other-site:nome': 'not ours',
  });
  migrateStorage(storage);
  const after = storage.all();
  assert.deepEqual(JSON.parse(after['cdz:progress']), NEW_PROGRESS);
  assert.deepEqual(JSON.parse(after['cdz:consent']), {
    v: 2,
    ads: false,
    analytics: true,
    at: '2026-12-30T12:00:00.000Z',
  });
  delete after['cdz:progress'];
  delete after['cdz:consent'];
  assert.deepEqual(after, {
    'other-site:nome': 'not ours',
    'cdz:name': 'Maria da Silva',
    'cdz:draft:seu-primeiro-programa.ola-mundo': 'print("<b>oi</b>")',
    'cdz:draft:free.editor': 'x = 1',
  });
  const once = JSON.stringify(storage.all());
  migrateStorage(storage);
  assert.equal(JSON.stringify(storage.all()), once, 'running again changes nothing');
});

test('migration: with data on both sides, progress is merged, the current name and draft win, and so does the latest consent', () => {
  const current = {
    v: 2,
    exercises: { 'extra.par-ou-impar': { ok: true, tries: 3, date: '2026-12-31' } },
    quizzes: {},
    days: ['2026-12-31'],
    last: null,
  };
  const consent = at => JSON.stringify({ v: 2, ads: true, analytics: true, at });
  const both = {
    'cdz:progresso': OLD_PROGRESS,
    'cdz:progress': JSON.stringify(current),
    'cdz:nome': 'Old',
    'cdz:name': 'Current',
    'cdz:rascunho:livre.editor': 'old',
    'cdz:draft:free.editor': 'current',
    'cdz:consentimento': OLD_CONSENT,
  };
  const after = migrate({ ...both, 'cdz:consent': consent('2026-12-31T00:00:00.000Z') });
  const progress = JSON.parse(after['cdz:progress']);
  assert.deepEqual(progress.exercises, {
    'seu-primeiro-programa.ola-mundo': { ok: true, tries: 2, date: '2026-12-29' },
    'extra.par-ou-impar': { ok: true, tries: 3, date: '2026-12-31' },
  });
  assert.deepEqual(progress.days, ['2026-12-29', '2026-12-30', '2026-12-31']);
  assert.deepEqual([after['cdz:name'], after['cdz:draft:free.editor']], ['Current', 'current']);
  assert.equal(JSON.parse(after['cdz:consent']).ads, true);
  assert.equal(Object.keys(after).length, 4, 'no old key is left');

  const withdrawnLater = migrate({ ...both, 'cdz:consent': consent('2026-12-29T00:00:00.000Z') });
  assert.equal(JSON.parse(withdrawnLater['cdz:consent']).ads, false);
});

test('migration: what is not understood stays where it is and never becomes consent', () => {
  for (const bad of ['{bad', 'null', '"text"', '[]', '{"v":99}', '{"v":1,"anuncios":"sim","estatisticas":true}']) {
    const initial = { 'cdz:consentimento': bad, 'cdz:progresso': bad.replace('"v":1,', '"v":7,') };
    assert.deepEqual(migrate(initial), initial, bad);
  }
  const noDate = migrate({ 'cdz:consentimento': '{"v":1,"anuncios":true,"estatisticas":false,"em":42}' });
  assert.deepEqual(JSON.parse(noDate['cdz:consent']), { v: 2, ads: true, analytics: false, at: '' });
  const partial = migrate({ 'cdz:progresso': '{"v":1,"exercicios":{"a.b":null,"a.c":{"ok":true}}}' });
  assert.deepEqual(JSON.parse(partial['cdz:progress']).exercises, { 'a.c': { ok: true, tries: 0, date: null } });
  assert.deepEqual(JSON.parse(migrate({ 'cdz:progresso': '{"v":1}' })['cdz:progress']).exercises, {});
});

test('migration: with full storage the old key stays; with blocked storage nothing breaks', () => {
  const full = fakeStorage({ 'cdz:nome': 'Ana', 'cdz:progresso': OLD_PROGRESS });
  full.setItem = () => {
    throw new Error('full');
  };
  migrateStorage(full);
  assert.deepEqual(full.all(), { 'cdz:nome': 'Ana', 'cdz:progresso': OLD_PROGRESS });
});

test('import: a file exported by the previous version brings progress and drafts', () => {
  const r = importProgress(OLD_EXPORT);
  assert.equal(r.ok, true);
  assert.equal(r.discarded, 0);
  assert.deepEqual(r.progress, NEW_PROGRESS);
  assert.deepEqual(r.drafts, { 'seu-primeiro-programa.ola-mundo': 'print("oi")', 'free.editor': 'x = 1' });
  assert.deepEqual(importProgress('{"app":"codigo-do-zero","progresso":{"v":1}}').drafts, {});
  assert.equal(importProgress('{"app":"codigo-do-zero","progresso":{"v":3}}').ok, false);
  assert.equal(importProgress('{"app":"other-site","progresso":{"v":1}}').ok, false);
});
