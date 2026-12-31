// Apoio dos testes de tela: abre uma página do site no jsdom e carrega nela os módulos de src/js.
//
// Os módulos do site leem `document` e guardam estado ao serem importados (como em uma aba de verdade).
// Por isso cada página aberta aqui importa cópias novas deles: o endereço ganha "?aba=N" e o gancho
// abaixo repete o "?aba=N" nos módulos importados por eles.
import { registerHooks } from 'node:module';
import { fileURLToPath } from 'node:url';
import { JSDOM, VirtualConsole } from 'jsdom';

const RAIZ_JS = new URL('../../src/js/', import.meta.url).href;
registerHooks({
  resolve(especificador, contexto, proximo) {
    const r = proximo(especificador, contexto);
    const aba = contexto.parentURL && /\?aba=\d+$/.exec(contexto.parentURL);
    return aba && r.url.startsWith(RAIZ_JS) && !r.url.includes('?') ? { ...r, url: r.url + aba[0] } : r;
  },
});

let abas = 0;

/** Espera as promessas e tarefas curtas pendentes (import dinâmico, fetch falso, evento toggle). */
export const respirar = (ms = 0) =>
  new Promise(r => {
    setTimeout(r, ms);
  });
export async function esperarAte(condicao, oque = 'a condição', limiteMs = 5000) {
  const fim = Date.now() + limiteMs;
  while (!condicao()) {
    if (Date.now() > fim) throw new Error(`demorou demais esperando ${oque}`);
    await respirar(2);
  }
}

/** Contexto 2D de mentira: anota os textos desenhados e mede a largura pelo tamanho da fonte. */
export class CanvasFalso {
  textos = [];
  font = '';
  measureText(t) {
    return { width: t.length * Number(/(\d+)px/.exec(this.font)?.[1] || 10) * 0.5 };
  }
  fillText(t) {
    this.textos.push({ texto: t, fonte: this.font });
  }
  fillRect() {}
  strokeRect() {}
  beginPath() {}
  moveTo() {}
  lineTo() {}
  stroke() {}
}

/** Web Worker de mentira: guarda os pedidos; o teste responde com `responder` ou chamando `falar`. */
export class WorkerFalso {
  static todos = [];
  static responder = null;
  static get atual() {
    return WorkerFalso.todos.at(-1);
  }
  static zerar(responder = null) {
    WorkerFalso.todos = [];
    WorkerFalso.responder = responder;
  }
  constructor(url, op) {
    this.url = String(url);
    this.op = op;
    this.pedidos = [];
    this.encerrado = false;
    WorkerFalso.todos.push(this);
  }
  postMessage(msg) {
    this.pedidos.push(structuredClone(msg));
    if (WorkerFalso.responder) queueMicrotask(() => WorkerFalso.responder(this, msg));
  }
  falar(data) {
    if (!this.encerrado) this.onmessage({ data });
  }
  terminate() {
    this.encerrado = true;
  }
}

const globais = (nome, valor) =>
  Object.defineProperty(globalThis, nome, { value: valor, configurable: true, writable: true });

/**
 * Abre `html` em uma aba nova.
 * @param op { url, guardado: {chave: valor}, fetch, semArmazenamento }
 * @returns {{window, document, $, $$, importar, clicar, digitar, scriptsExternos, recargas, baixados, guardado}}
 */
export function abrirPagina(html, op = {}) {
  abas += 1;
  const aba = abas;
  const console = new VirtualConsole();
  const estado = { recargas: 0, baixados: [], impressoes: 0, rolagens: 0, canvas: null };
  // O jsdom não recarrega nem navega: ele avisa por aqui.
  console.on('jsdomError', e => {
    if (/navigation/i.test(e.message)) estado.recargas += 1;
  });
  const dom = new JSDOM(html, {
    url: op.url || 'https://rcjrpaulo.github.io/codigo-do-zero/',
    virtualConsole: console,
    pretendToBeVisual: true,
  });
  const { window } = dom;
  const { document } = window;
  for (const [k, v] of Object.entries(op.guardado || {})) window.localStorage.setItem(k, v);
  if (op.semArmazenamento)
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new Error('bloqueado');
      },
    });

  window.Element.prototype.scrollIntoView = () => {
    estado.rolagens += 1;
  };
  window.print = () => {
    estado.impressoes += 1;
  };
  window.HTMLCanvasElement.prototype.getContext = () => {
    estado.canvas = new CanvasFalso();
    return estado.canvas;
  };
  window.HTMLCanvasElement.prototype.toDataURL = () =>
    `data:image/png;base64,${Buffer.from('imagem de teste').toString('base64')}`;
  URL.createObjectURL = blob => {
    estado.baixados.push({ blob });
    return 'blob:teste';
  };
  URL.revokeObjectURL = () => {};
  document.addEventListener('click', ev => {
    if (ev.target.matches?.('a[download]')) {
      estado.baixados.at(-1).nome = ev.target.download;
      ev.preventDefault();
    }
  });

  globais('window', window);
  globais('document', document);
  globais('navigator', window.navigator);
  for (const nome of ['Node', 'Event', 'CustomEvent']) globais(nome, window[nome]);
  globais('CSS', { escape: s => String(s).replace(/[^a-zA-Z0-9_-]/g, '\\$&') });
  globais('Worker', op.Worker || WorkerFalso);
  globais(
    'fetch',
    op.fetch ||
      (async () => {
        throw new Error('rede não esperada neste teste');
      })
  );

  const $ = s => document.querySelector(s);
  return Object.assign(estado, {
    window,
    document,
    $,
    $$: s => [...document.querySelectorAll(s)],
    importar: arquivo => import(`${RAIZ_JS}${arquivo}?aba=${aba}`),
    clicar(alvo) {
      const e = typeof alvo === 'string' ? $(alvo) : alvo;
      if (!e) throw new Error(`não achei ${alvo}`);
      e.click();
    },
    digitar(area, texto) {
      area.value = texto;
      area.dispatchEvent(new window.Event('input', { bubbles: true }));
    },
    tecla(area, key, extra = {}) {
      const ev = new window.KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...extra });
      area.dispatchEvent(ev);
      return ev;
    },
    scriptsExternos: () =>
      [...document.querySelectorAll('script[src]')]
        .map(s => s.src)
        .filter(s => !s.startsWith('https://rcjrpaulo.github.io/')),
    guardado: chave => JSON.parse(window.localStorage.getItem(chave)),
  });
}

/** fetch falso que entrega um JSON (ou uma resposta de erro). */
export const fetchDeJson =
  (dados, ok = true) =>
  async () => ({ ok, json: async () => structuredClone(dados) });
export const RAIZ = fileURLToPath(new URL('../../', import.meta.url));
