// Web Worker (módulo): carrega o Pyodide do próprio site e executa o código do aluno.
// Nada aqui toca a página: o worker só troca mensagens de texto/JSON com a aba.
let pyodide = null;
let executarJson = null;
let idAtual = 0;
let fila = [];
let tamanho = 0;
let ultimoEnvio = 0;

function despejar() {
  if (fila.length) {
    self.postMessage({ tipo: 'eventos', id: idAtual, eventos: fila });
    fila = [];
    tamanho = 0;
  }
  ultimoEnvio = Date.now();
}

// Chamado pelo Python a cada pedaço de saída. Junta e envia em lotes para não afogar a aba.
function emitir(tipo, texto) {
  const ultimo = fila[fila.length - 1];
  if (ultimo && ultimo[0] === tipo) ultimo[1] += texto;
  else fila.push([String(tipo), String(texto)]);
  tamanho += texto.length;
  if (tamanho > 4000 || Date.now() - ultimoEnvio > 80) despejar();
}

// Depois que o Python carregou, o worker não precisa mais de rede nem de armazenamento.
// Tirar essas funções do escopo é uma barreira a mais contra código colado de terceiros
// (não é uma caixa-forte: veja "Código do aluno" em NOTAS.md).
function fecharPortas() {
  const nomes = [
    'fetch',
    'XMLHttpRequest',
    'WebSocket',
    'WebSocketStream',
    'WebTransport',
    'EventSource',
    'RTCPeerConnection',
    'indexedDB',
    'caches',
    'cookieStore',
    'Worker',
    'SharedWorker',
    'BroadcastChannel',
    'importScripts',
  ];
  for (const nome of nomes) {
    for (let alvo = self; alvo; alvo = Object.getPrototypeOf(alvo)) {
      try {
        if (Object.hasOwn(alvo, nome))
          Object.defineProperty(alvo, nome, { value: undefined, writable: false, configurable: false });
      } catch {
        /* propriedade que o navegador não deixa trocar */
      }
    }
  }
}

async function preparar(config) {
  self.postMessage({ tipo: 'carregando' });
  const { loadPyodide } = await import(`${config.pyodide}pyodide.mjs`);
  pyodide = await loadPyodide({ indexURL: config.pyodide });
  const resposta = await fetch(config.harness);
  if (!resposta.ok) throw new Error('não foi possível baixar o harness');
  pyodide.runPython(await resposta.text());
  executarJson = pyodide.globals.get('executar_json');
  fecharPortas();
  self.postMessage({ tipo: 'pronto' });
}

self.onmessage = async ev => {
  const msg = ev.data;
  try {
    if (!pyodide) await preparar(msg.config);
    idAtual = msg.id;
    if (msg.tipo === 'rodar') {
      self.postMessage({ tipo: 'inicio', id: msg.id, indice: 0 });
      ultimoEnvio = Date.now();
      const texto = executarJson(JSON.stringify(msg.pedido), emitir);
      despejar();
      self.postMessage({ tipo: 'fim', id: msg.id, resultado: JSON.parse(texto) });
    } else if (msg.tipo === 'testar') {
      for (let i = 0; i < msg.pedidos.length; i += 1) {
        self.postMessage({ tipo: 'inicio', id: msg.id, indice: i });
        const texto = executarJson(JSON.stringify(msg.pedidos[i]));
        self.postMessage({ tipo: 'teste', id: msg.id, indice: i, resultado: JSON.parse(texto) });
      }
      self.postMessage({ tipo: 'fim', id: msg.id });
    }
  } catch (e) {
    self.postMessage({ tipo: 'falha', id: msg.id, mensagem: String(e && e.message ? e.message : e).slice(0, 300) });
  }
};
