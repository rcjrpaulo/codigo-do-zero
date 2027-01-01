// The site shares the rcjrpaulo.github.io origin with other sites: these tests make sure that
// we only touch the "cdz:" keys and that nothing read from localStorage is used without validation.
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

class FakeStorage {
  constructor() {
    this.entries = new Map();
  }
  get length() {
    return this.entries.size;
  }
  key(i) {
    return [...this.entries.keys()][i] ?? null;
  }
  getItem(k) {
    return this.entries.has(k) ? this.entries.get(k) : null;
  }
  setItem(k, v) {
    this.entries.set(String(k), String(v));
  }
  removeItem(k) {
    this.entries.delete(k);
  }
  clear() {
    throw new Error('localStorage.clear() must not be called: it would erase data of other sites of the same origin');
  }
}

const events = [];
globalThis.window = { localStorage: new FakeStorage() };
globalThis.document = {
  dispatchEvent: e => {
    events.push(e.type);
    return true;
  },
};
const a = await import('../src/js/storage.js');
const ls = () => globalThis.window.localStorage;

beforeEach(() => {
  globalThis.window.localStorage = new FakeStorage();
  events.length = 0;
});

test('every saved key starts with the cdz: prefix', () => {
  a.saveProgress({
    v: 2,
    exercises: { 'aula-a.um': { ok: true, tries: 1, date: '2026-12-30' } },
    quizzes: {},
    days: ['2026-12-30'],
    last: 'aula-a',
  });
  a.saveDraft('aula-a.um', 'print(1)');
  a.saveName('Maria');
  a.saveConsent(false, true);
  const keys = [...ls().entries.keys()];
  assert.equal(keys.length, 4);
  for (const c of keys) assert.ok(c.startsWith('cdz:'), c);
  assert.equal(a.PREFIX, 'cdz:');
});

test('eraseAll removes only the site keys and leaves the ones of the neighbors of the origin', () => {
  ls().setItem('other-site:cart', '{"items":3}');
  ls().setItem('progress', 'from another site');
  ls().setItem('cdzfake', 'does not have the colon');
  a.saveProgress({ v: 2, exercises: {}, quizzes: {}, days: [], last: null });
  a.saveDraft('aula-a.um', 'x = 1');
  a.saveDraft('free.editor', 'y = 2');
  a.saveName('Maria');
  a.saveConsent(true, false);
  assert.equal(a.eraseAll(), 5);
  assert.deepEqual([...ls().entries.keys()].sort(), ['cdzfake', 'other-site:cart', 'progress']);
  assert.equal(a.readName(), '');
  assert.equal(a.readConsent(), null);
  assert.ok(events.includes('cdz:progress'));
});

test('hostile values written by another site of the same origin are discarded or cleaned', () => {
  ls().setItem(
    'cdz:progress',
    '{"v":2,"exercises":{"<img src=x onerror=alert(1)>":{"ok":true,"tries":1},"__proto__":{"ok":true,"tries":1},"aula-a.um":{"ok":true,"tries":1,"date":"<script>"}},"days":["<svg/onload=alert(1)>"],"last":"javascript:alert(1)"}'
  );
  assert.deepEqual(a.readProgress(), {
    v: 2,
    exercises: { 'aula-a.um': { ok: true, tries: 1, date: null } },
    quizzes: {},
    days: [],
    last: null,
  });
  ls().setItem('cdz:progress', 'this is not JSON');
  assert.deepEqual(a.readProgress().exercises, {});
  ls().setItem('cdz:progress', '"just a text"');
  assert.deepEqual(a.readProgress().exercises, {});
  ls().setItem('cdz:progress', `{"v":2,"junk":"${'x'.repeat(500000)}"}`);
  assert.deepEqual(a.readProgress().days, []);

  ls().setItem('cdz:name', '<img src=x onerror=alert(1)>\n' + 'A'.repeat(500));
  assert.ok(!/[<>\n]/.test(a.readName()));
  assert.ok(a.readName().length <= 60);

  for (const bad of [
    '{"v":2,"ads":"yes","analytics":true}',
    '{"v":3,"ads":true,"analytics":true}',
    '[true,true]',
    'true',
    '{"ads":true,"analytics":true}',
    'x'.repeat(600),
  ]) {
    ls().setItem('cdz:consent', bad);
    assert.equal(a.readConsent(), null, bad);
  }
});

test('saved consent keeps the two choices apart', () => {
  a.saveConsent(false, true);
  const c = a.readConsent();
  assert.equal(c.ads, false);
  assert.equal(c.analytics, true);
  a.saveConsent(false, false);
  assert.deepEqual([a.readConsent().ads, a.readConsent().analytics], [false, false]);
});

test('drafts: an invalid id does not become a key; text that is too big is refused', () => {
  assert.equal(a.saveDraft('../../x', 'print(1)'), false);
  assert.equal(a.saveDraft('__proto__', 'print(1)'), false);
  assert.equal(a.saveDraft('aula-a.um', 'x'.repeat(20001)), false);
  assert.equal(ls().length, 0);
  ls().setItem('cdz:draft:aula-a.um', 'x'.repeat(30000));
  ls().setItem('cdz:draft:<script>', 'alert(1)');
  ls().setItem('cdz:draft:aula-b.um', 'ok = True');
  assert.equal(a.readDraft('aula-a.um'), null);
  assert.deepEqual(a.allDrafts(), { 'aula-b.um': 'ok = True' });
});

test('without localStorage (private mode or blocked) nothing breaks', () => {
  globalThis.window.localStorage = {
    get length() {
      throw new Error('blocked');
    },
    getItem() {
      throw new Error('blocked');
    },
    setItem() {
      throw new Error('blocked');
    },
    removeItem() {
      throw new Error('blocked');
    },
    key() {
      throw new Error('blocked');
    },
  };
  assert.deepEqual(a.readProgress().exercises, {});
  assert.equal(a.saveProgress({ v: 2 }), false);
  assert.equal(a.readDraft('aula-a.um'), null);
  assert.equal(a.eraseAll(), 0);
  assert.equal(a.readConsent(), null);
});

test('without being able to remove (read-only storage) the site goes on; an invalid id and a strange date are ignored', () => {
  ls().setItem('cdz:name', 'Ana');
  ls().removeItem = () => {
    throw new Error('read only');
  };
  assert.equal(a.eraseAll(), 1);
  assert.equal(a.readName(), 'Ana');
  assert.equal(a.readDraft('../x'), null);
  a.removeDraft('../x');
  ls().setItem('cdz:consent', '{"v":2,"ads":true,"analytics":false,"at":42}');
  assert.deepEqual(a.readConsent(), { ads: true, analytics: false, at: '' });
});
