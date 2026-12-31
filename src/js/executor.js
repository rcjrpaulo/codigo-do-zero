// Dono do Web Worker do Python. Uma execução por vez, com botão de parar e tempo limite.
// Para interromper um laço infinito o worker é encerrado (terminate) e outro é criado na próxima vez.
const dados = document.documentElement.dataset;
const CONFIG = {
  pyodide: new URL(dados.pyodide || '/', window.location.origin).href,
  harness: new URL(`${dados.ativos || '/'}py/harness.py`, window.location.origin).href,
};
export const LIMITE_RODAR_MS = 15000;
export const LIMITE_TESTE_MS = 8000;

let worker = null;
let carregado = false;
let atual = null; // {id, tipo, resolver, aoEvento, aoTeste, resultados, total, timer, tempoMs}
let seq = 0;
const ouvintes = new Set();

/** Estados: 'livre' | 'carregando' | 'rodando' */
export function aoMudarEstado(fn) {
  ouvintes.add(fn);
  return () => ouvintes.delete(fn);
}
function avisar(estado) {
  for (const fn of ouvintes) fn(estado);
}
export const ocupado = () => atual !== null;
export const pythonCarregado = () => carregado;

function matar() {
  if (worker) worker.terminate();
  worker = null;
  carregado = false;
}

function concluir(valor) {
  const tarefa = atual;
  clearTimeout(tarefa.timer);
  atual = null;
  avisar('livre');
  tarefa.resolver(valor);
}

function completarTestes(tarefa, motivo) {
  const lista = tarefa.resultados.slice();
  let marcou = false;
  for (let i = 0; i < tarefa.total; i += 1) {
    if (lista[i]) continue;
    lista[i] = marcou ? { naoRodou: true } : { ...motivo };
    marcou = true;
  }
  return lista;
}

function estourouTempo() {
  const tarefa = atual;
  matar();
  concluir(tarefa.tipo === 'rodar' ? { tempoEsgotado: true } : completarTestes(tarefa, { tempoEsgotado: true }));
}

function aoReceber(ev) {
  const msg = ev.data;
  if (!msg || typeof msg !== 'object') return;
  if (msg.tipo === 'carregando') {
    avisar('carregando');
    return;
  }
  if (msg.tipo === 'pronto') {
    carregado = true;
    avisar('rodando');
    return;
  }
  const tarefa = atual;
  if (!tarefa || msg.id !== tarefa.id) return;
  if (msg.tipo === 'inicio') {
    clearTimeout(tarefa.timer);
    tarefa.timer = setTimeout(estourouTempo, tarefa.tempoMs);
  } else if (msg.tipo === 'eventos') {
    if (tarefa.aoEvento && Array.isArray(msg.eventos))
      for (const e of msg.eventos) tarefa.aoEvento(String(e[0]), String(e[1]));
  } else if (msg.tipo === 'teste') {
    clearTimeout(tarefa.timer);
    tarefa.resultados[msg.indice] = msg.resultado;
    if (tarefa.aoTeste) tarefa.aoTeste(msg.indice, msg.resultado);
  } else if (msg.tipo === 'fim') {
    concluir(tarefa.tipo === 'rodar' ? msg.resultado : tarefa.resultados);
  } else if (msg.tipo === 'falha') {
    matar();
    const falha = { falha: true, mensagem: String(msg.mensagem || '') };
    concluir(tarefa.tipo === 'rodar' ? falha : completarTestes(tarefa, falha));
  }
}

function enviar(tarefa, mensagem) {
  if (atual) return Promise.resolve(tarefa.tipo === 'rodar' ? { ocupado: true } : []);
  return new Promise(resolver => {
    atual = { ...tarefa, id: ++seq, resolver, timer: null };
    if (!worker) {
      try {
        worker = new Worker(new URL('./py-worker.js', import.meta.url), { type: 'module' });
      } catch {
        const falha = { falha: true, mensagem: 'Este navegador não conseguiu iniciar o Python.' };
        concluir(tarefa.tipo === 'rodar' ? falha : completarTestes(atual, falha));
        return;
      }
      worker.onmessage = aoReceber;
      worker.onerror = () => {
        const t = atual;
        matar();
        if (t)
          concluir(
            t.tipo === 'rodar'
              ? { falha: true, mensagem: 'O Python não pôde ser carregado.' }
              : completarTestes(t, { falha: true, mensagem: 'O Python não pôde ser carregado.' })
          );
      };
    }
    avisar(carregado ? 'rodando' : 'carregando');
    worker.postMessage({ ...mensagem, id: atual.id, config: CONFIG });
  });
}

/** Roda um programa. Resolve com o resultado do harness, ou {tempoEsgotado}, {interrompido}, {falha}, {ocupado}. */
export function rodar(pedido, { aoEvento, tempoMs = LIMITE_RODAR_MS } = {}) {
  return enviar({ tipo: 'rodar', aoEvento, tempoMs }, { tipo: 'rodar', pedido });
}

/** Roda vários pedidos (um por teste). Resolve com a lista de resultados, na mesma ordem. */
export function testar(pedidos, { aoTeste, tempoMs = LIMITE_TESTE_MS } = {}) {
  return enviar(
    { tipo: 'testar', aoTeste, tempoMs, resultados: [], total: pedidos.length },
    { tipo: 'testar', pedidos }
  );
}

/** Interrompe o que estiver rodando (inclusive laço infinito). */
export function parar() {
  const tarefa = atual;
  if (!tarefa) return;
  matar();
  concluir(tarefa.tipo === 'rodar' ? { interrompido: true } : completarTestes(tarefa, { interrompido: true }));
}
