// Owner of the Python Web Worker. One run at a time, with a stop button and a time limit.
// To interrupt an infinite loop the worker is terminated and another one is created next time.
const data = document.documentElement.dataset;
const CONFIG = {
  pyodide: new URL(data.pyodide || '/', window.location.origin).href,
  harness: new URL(`${data.assets || '/'}py/harness.py`, window.location.origin).href,
};
export const RUN_LIMIT_MS = 15000;
export const TEST_CASE_LIMIT_MS = 8000;

let worker = null;
let loaded = false;
let current = null; // {id, type, resolve, onEvent, onTestCase, results, total, timer, timeoutMs}
let seq = 0;
const listeners = new Set();

/** States: 'idle' | 'loading' | 'running' */
export function onStateChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
function notify(state) {
  for (const fn of listeners) fn(state);
}
export const busy = () => current !== null;
export const isPythonLoaded = () => loaded;

function kill() {
  if (worker) worker.terminate();
  worker = null;
  loaded = false;
}

function finish(value) {
  const task = current;
  clearTimeout(task.timer);
  current = null;
  notify('idle');
  task.resolver(value);
}

function fillResults(task, reason) {
  const list = task.results.slice();
  let marked = false;
  for (let i = 0; i < task.total; i += 1) {
    if (list[i]) continue;
    list[i] = marked ? { notRun: true } : { ...reason };
    marked = true;
  }
  return list;
}

function onTimeout() {
  const task = current;
  kill();
  close(task, { timedOut: true });
}

/** Ends the task without a result: a program gets the reason; a grading marks the test cases that were left. */
const close = (task, reason) => finish(task.type === 'run' ? reason : fillResults(task, reason));

/** Worker messages about the task in progress. */
const HANDLERS = {
  start(task) {
    clearTimeout(task.timer);
    task.timer = setTimeout(onTimeout, task.timeoutMs);
  },
  events(task, msg) {
    if (!task.onEvent || !Array.isArray(msg.events)) return;
    for (const [type, text] of msg.events) task.onEvent(String(type), String(text));
  },
  testCase(task, msg) {
    clearTimeout(task.timer);
    task.results[msg.index] = msg.result;
    if (task.onTestCase) task.onTestCase(msg.index, msg.result);
  },
  end(task, msg) {
    finish(task.type === 'run' ? msg.result : task.results);
  },
  failure(task, msg) {
    kill();
    close(task, { failure: true, message: String(msg.message || '') });
  },
};

function onReceive({ data: msg }) {
  if (!msg || typeof msg !== 'object') return;
  if (msg.type === 'loading') notify('loading');
  else if (msg.type === 'ready') {
    loaded = true;
    notify('running');
  } else if (current && msg.id === current.id && Object.hasOwn(HANDLERS, msg.type)) HANDLERS[msg.type](current, msg);
}

function send(task, message) {
  if (current) return Promise.resolve(task.type === 'run' ? { busy: true } : []);
  return new Promise(resolver => {
    current = { ...task, id: ++seq, resolver, timer: null };
    if (!worker) {
      try {
        worker = new Worker(new URL('./py-worker.js', import.meta.url), { type: 'module' });
      } catch {
        close(current, { failure: true, message: 'Este navegador não conseguiu iniciar o Python.' });
        return;
      }
      worker.onmessage = onReceive;
      worker.onerror = () => {
        const t = current;
        kill();
        if (t) close(t, { failure: true, message: 'O Python não pôde ser carregado.' });
      };
    }
    notify(loaded ? 'running' : 'loading');
    worker.postMessage({ ...message, id: current.id, config: CONFIG });
  });
}

/** Runs a program. Resolves with the harness result, or {timedOut}, {interrupted}, {failure}, {busy}. */
export function run(request, { onEvent, timeoutMs = RUN_LIMIT_MS } = {}) {
  return send({ type: 'run', onEvent, timeoutMs }, { type: 'run', request });
}

/** Runs several requests (one per test case). Resolves with the list of results, in the same order. */
export function runTestCases(requests, { onTestCase, timeoutMs = TEST_CASE_LIMIT_MS } = {}) {
  return send({ type: 'test', onTestCase, timeoutMs, results: [], total: requests.length }, { type: 'test', requests });
}

/** Interrupts whatever is running (including an infinite loop). */
export function stop() {
  const task = current;
  if (!task) return;
  kill();
  finish(task.type === 'run' ? { interrupted: true } : fillResults(task, { interrupted: true }));
}
