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
  encerrar(tarefa, { tempoEsgotado: true });
}

/** Termina a tarefa sem resultado: um programa recebe o motivo; uma correção marca os testes que faltaram. */
const encerrar = (tarefa, motivo) => concluir(tarefa.tipo === 'rodar' ? motivo : completarTestes(tarefa, motivo));

/** Mensagens do worker sobre a tarefa em andamento. */
const RECEBER = {
  inicio(tarefa) {
    clearTimeout(tarefa.timer);
    tarefa.timer = setTimeout(estourouTempo, tarefa.tempoMs);
  },
  eventos(tarefa, msg) {
    if (!tarefa.aoEvento || !Array.isArray(msg.eventos)) return;
    for (const [tipo, texto] of msg.eventos) tarefa.aoEvento(String(tipo), String(texto));
  },
  teste(tarefa, msg) {
    clearTimeout(tarefa.timer);
    tarefa.resultados[msg.indice] = msg.resultado;
    if (tarefa.aoTeste) tarefa.aoTeste(msg.indice, msg.resultado);
  },
  fim(tarefa, msg) {
    concluir(tarefa.tipo === 'rodar' ? msg.resultado : tarefa.resultados);
  },
  falha(tarefa, msg) {
    matar();
    encerrar(tarefa, { falha: true, mensagem: String(msg.mensagem || '') });
  },
};

function aoReceber({ data: msg }) {
  if (!msg || typeof msg !== 'object') return;
  if (msg.tipo === 'carregando') avisar('carregando');
  else if (msg.tipo === 'pronto') {
    carregado = true;
    avisar('rodando');
  } else if (atual && msg.id === atual.id && Object.hasOwn(RECEBER, msg.tipo)) RECEBER[msg.tipo](atual, msg);
}

function enviar(tarefa, mensagem) {
  if (atual) return Promise.resolve(tarefa.tipo === 'rodar' ? { ocupado: true } : []);
  return new Promise(resolver => {
    atual = { ...tarefa, id: ++seq, resolver, timer: null };
    if (!worker) {
      try {
        worker = new Worker(new URL('./py-worker.js', import.meta.url), { type: 'module' });
      } catch {
        encerrar(atual, { falha: true, mensagem: 'Este navegador não conseguiu iniciar o Python.' });
        return;
      }
      worker.onmessage = aoReceber;
      worker.onerror = () => {
        const t = atual;
        matar();
        if (t) encerrar(t, { falha: true, mensagem: 'O Python não pôde ser carregado.' });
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
