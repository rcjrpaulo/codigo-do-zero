// Roda dentro de um worker_thread do Node: carrega o Pyodide e executa pedidos em fila.
import { parentPort } from 'node:worker_threads';
import { readFileSync } from 'node:fs';
import { loadPyodide } from 'pyodide';

const harness = readFileSync(new URL('../../src/py/harness.py', import.meta.url), 'utf8');
const py = await loadPyodide();
py.runPython(harness);
const executarJson = py.globals.get('executar_json');
parentPort.postMessage({ tipo: 'pronto', versao: py.version });

parentPort.on('message', (msg) => {
  try {
    const texto = executarJson(JSON.stringify(msg.pedido));
    parentPort.postMessage({ tipo: 'resultado', id: msg.id, resultado: JSON.parse(texto) });
  } catch (e) {
    parentPort.postMessage({ tipo: 'resultado', id: msg.id, falha: String(e && e.message ? e.message : e) });
  }
});
