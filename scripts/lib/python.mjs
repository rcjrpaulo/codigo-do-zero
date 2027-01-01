// Python runner for Node (build, validate and tests): the same Pyodide and the same
// harness as in the browser, in a worker_thread with a time limit. If some code hangs,
// the worker is terminated and another one is created on the next request.
import { Worker } from 'node:worker_threads';

export function createPython() {
  let worker = null;
  let ready = null;
  let seq = 0;
  let version = null;
  const pending = new Map();

  function init() {
    worker = new Worker(new URL('./python-worker.mjs', import.meta.url));
    ready = new Promise((resolve, reject) => {
      worker.once('error', reject);
      worker.on('message', msg => {
        if (msg.type === 'ready') {
          version = msg.version;
          resolve();
          return;
        }
        const p = pending.get(msg.id);
        if (!p) return;
        pending.delete(msg.id);
        clearTimeout(p.timer);
        if (msg.failure) p.reject(new Error(msg.failure));
        else p.resolve(msg.result);
      });
    });
    return ready;
  }

  async function kill() {
    const w = worker;
    worker = null;
    ready = null;
    if (w) await w.terminate();
  }

  return {
    get version() {
      return version;
    },
    /** @returns the harness result, or {timedOut:true} */
    async execute(request, { timeoutMs = 10000 } = {}) {
      if (!worker) init();
      await ready;
      const id = ++seq;
      return new Promise((resolve, reject) => {
        const timer = setTimeout(async () => {
          pending.delete(id);
          await kill();
          resolve({ timedOut: true });
        }, timeoutMs);
        pending.set(id, { resolve, reject, timer });
        worker.postMessage({ id, request });
      });
    },
    close: kill,
  };
}
