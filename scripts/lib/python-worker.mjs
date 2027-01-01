// Runs inside a Node worker_thread: loads Pyodide and executes requests in a queue.
import { parentPort } from 'node:worker_threads';
import { readFileSync } from 'node:fs';
import { loadPyodide } from 'pyodide';

const harness = readFileSync(new URL('../../src/py/harness.py', import.meta.url), 'utf8');
const py = await loadPyodide();
py.runPython(harness);
const executeJson = py.globals.get('execute_json');
parentPort.postMessage({ type: 'ready', version: py.version });

parentPort.on('message', msg => {
  try {
    const text = executeJson(JSON.stringify(msg.request));
    parentPort.postMessage({ type: 'result', id: msg.id, result: JSON.parse(text) });
  } catch (e) {
    parentPort.postMessage({ type: 'result', id: msg.id, failure: String(e && e.message ? e.message : e) });
  }
});
