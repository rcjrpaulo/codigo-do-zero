// The Python Web Worker, loaded in Node with a fake `self` and a fake Pyodide.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { TMP } from './support/mini-site.mjs';

const dir = join(TMP, 'fake-pyodide');
mkdirSync(dir, { recursive: true });
writeFileSync(join(dir, 'pyodide.mjs'), 'export const loadPyodide = (op) => globalThis.fakePyodide(op);\n');
after(() => rmSync(dir, { recursive: true, force: true }));
const CONFIG = { pyodide: `${pathToFileURL(dir).href}/`, harness: 'https://site.example/harness.py' };

let n = 0;
/** Starts a new worker. `execute` plays the part of the harness execute_json. */
async function startWorker({ execute = () => '{}', harnessResponse = { ok: true, text: async () => 'HARNESS' } } = {}) {
  const messages = [];
  const ran = [];
  const proto = {
    fetch: () => 'network',
    WebSocket: class {},
    get indexedDB() {
      return 'database';
    },
  };
  const self = Object.assign(Object.create(proto), {
    postMessage: m => messages.push(structuredClone(m)),
    importScripts: () => {},
  });
  Object.defineProperty(self, 'caches', { value: 'locked', configurable: false });
  globalThis.self = self;
  globalThis.fetch = async url => {
    assert.equal(url, CONFIG.harness);
    return harnessResponse;
  };
  globalThis.fakePyodide = async ({ indexURL }) => {
    assert.equal(indexURL, CONFIG.pyodide);
    return { runPython: c => ran.push(c), globals: { get: name => (name === 'execute_json' ? execute : null) } };
  };
  n += 1;
  await import(`../src/js/py-worker.js?worker=${n}`);
  return { self, messages, ran, send: data => self.onmessage({ data: { config: CONFIG, ...data } }) };
}

test('run: loads Python once, joins the output in batches and returns the result', async () => {
  const requests = [];
  const w = await startWorker({
    execute: (request, emit) => {
      requests.push(JSON.parse(request));
      emit('output', 'a');
      emit('output', 'b');
      emit('stderr', 'c');
      return '{"output":"ab"}';
    },
  });
  await w.send({ type: 'run', id: 7, request: { code: 'x' } });
  assert.deepEqual(w.ran, ['HARNESS']);
  assert.deepEqual(w.messages, [
    { type: 'loading' },
    { type: 'ready' },
    { type: 'start', id: 7, index: 0 },
    {
      type: 'events',
      id: 7,
      events: [
        ['output', 'ab'],
        ['stderr', 'c'],
      ],
    },
    { type: 'end', id: 7, result: { output: 'ab' } },
  ]);
  w.messages.length = 0;
  await w.send({ type: 'run', id: 8, request: { code: 'y' } });
  assert.equal(w.messages[0].type, 'start', 'does not load again');
  assert.deepEqual(
    requests.map(p => p.code),
    ['x', 'y']
  );
});

test('long output goes out in more than one batch, without losing text; a silent program sends no empty batch', async () => {
  const w = await startWorker({
    execute: (_, emit) => {
      for (let i = 0; i < 3; i += 1) emit('output', 'x'.repeat(3000));
      return '{}';
    },
  });
  await w.send({ type: 'run', id: 1, request: {} });
  const batches = w.messages.filter(m => m.type === 'events');
  assert.deepEqual(
    batches.map(l => l.events[0][1].length),
    [6000, 3000]
  );
  const silent = await startWorker();
  await silent.send({ type: 'run', id: 1, request: {} });
  assert.equal(
    silent.messages.some(m => m.type === 'events'),
    false
  );
});

test('test: one result per test, in order', async () => {
  const w = await startWorker({ execute: p => JSON.stringify({ output: JSON.parse(p).code }) });
  await w.send({ type: 'test', id: 3, requests: [{ code: 'um' }, { code: 'dois' }] });
  assert.deepEqual(w.messages.slice(2), [
    { type: 'start', id: 3, index: 0 },
    { type: 'testCase', id: 3, index: 0, result: { output: 'um' } },
    { type: 'start', id: 3, index: 1 },
    { type: 'testCase', id: 3, index: 1, result: { output: 'dois' } },
    { type: 'end', id: 3 },
  ]);
  const before = w.messages.length;
  await w.send({ type: 'invented', id: 4 });
  assert.equal(w.messages.length, before, 'an unknown request is ignored');
});

test('after loading, the student code has neither network nor storage', async () => {
  const w = await startWorker();
  assert.equal(w.self.fetch(), 'network');
  await w.send({ type: 'run', id: 1, request: {} });
  for (const name of ['fetch', 'WebSocket', 'indexedDB', 'importScripts']) assert.equal(w.self[name], undefined, name);
  assert.throws(
    () => {
      'use strict';
      w.self.fetch = () => {};
    },
    TypeError,
    'it cannot be put back'
  );
  assert.equal(
    w.self.caches,
    'locked',
    'a property that the browser does not let us replace does not take the worker down'
  );
});

test('failures become a short message: harness unavailable, Python error and an exception that is not an Error', async () => {
  const withoutHarness = await startWorker({ harnessResponse: { ok: false } });
  await withoutHarness.send({ type: 'run', id: 1, request: {} });
  assert.deepEqual(withoutHarness.messages.at(-1), {
    type: 'failure',
    id: 1,
    message: 'could not download the harness',
  });
  const long = await startWorker({
    execute: () => {
      throw new Error('e'.repeat(900));
    },
  });
  await long.send({ type: 'run', id: 2, request: {} });
  assert.equal(long.messages.at(-1).message.length, 300);
  const text = await startWorker({
    execute: () => {
      throw 'just text';
    },
  });
  await text.send({ type: 'test', id: 3, requests: [{}] });
  assert.deepEqual(text.messages.at(-1), { type: 'failure', id: 3, message: 'just text' });
});
