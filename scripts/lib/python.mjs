// Executor de Python para o Node (build, validar e testes): o mesmo Pyodide e o mesmo
// harness do navegador, em um worker_thread com tempo limite. Se um código travar,
// o worker é encerrado e outro é criado no próximo pedido.
import { Worker } from 'node:worker_threads';

export function criarPython() {
  let worker = null;
  let pronto = null;
  let seq = 0;
  let versao = null;
  const pendentes = new Map();

  function iniciar() {
    worker = new Worker(new URL('./python-worker.mjs', import.meta.url));
    pronto = new Promise((resolve, reject) => {
      worker.once('error', reject);
      worker.on('message', msg => {
        if (msg.tipo === 'pronto') {
          versao = msg.versao;
          resolve();
          return;
        }
        const p = pendentes.get(msg.id);
        if (!p) return;
        pendentes.delete(msg.id);
        clearTimeout(p.timer);
        if (msg.falha) p.reject(new Error(msg.falha));
        else p.resolve(msg.resultado);
      });
    });
    return pronto;
  }

  async function matar() {
    const w = worker;
    worker = null;
    pronto = null;
    if (w) await w.terminate();
  }

  return {
    get versao() {
      return versao;
    },
    /** @returns resultado do harness, ou {tempoEsgotado:true} */
    async executar(pedido, { tempoMs = 10000 } = {}) {
      if (!worker) iniciar();
      await pronto;
      const id = ++seq;
      return new Promise((resolve, reject) => {
        const timer = setTimeout(async () => {
          pendentes.delete(id);
          await matar();
          resolve({ tempoEsgotado: true });
        }, tempoMs);
        pendentes.set(id, { resolve, reject, timer });
        worker.postMessage({ id, pedido });
      });
    },
    encerrar: matar,
  };
}
