// Support for the screen tests: opens a page of the site in jsdom and loads the modules of src/js in it.
//
// The modules of the site read `document` and keep state when they are imported (as in a real tab).
// That is why each page opened here imports new copies of them: the address gets "?tab=N" and the hook
// below repeats the "?tab=N" in the modules they import.
import { registerHooks } from 'node:module';
import { fileURLToPath } from 'node:url';
import { JSDOM, VirtualConsole } from 'jsdom';

const JS_ROOT = new URL('../../src/js/', import.meta.url).href;
registerHooks({
  resolve(specifier, context, next) {
    const r = next(specifier, context);
    const tab = context.parentURL && /\?tab=\d+$/.exec(context.parentURL);
    return tab && r.url.startsWith(JS_ROOT) && !r.url.includes('?') ? { ...r, url: r.url + tab[0] } : r;
  },
});

let tabs = 0;

/** Waits for the pending promises and short tasks (dynamic import, fake fetch, toggle event). */
export const settle = (ms = 0) =>
  new Promise(r => {
    setTimeout(r, ms);
  });
export async function waitUntil(condition, what = 'the condition', limitMs = 5000) {
  const end = Date.now() + limitMs;
  while (!condition()) {
    if (Date.now() > end) throw new Error(`took too long waiting for ${what}`);
    await settle(2);
  }
}

/** Fake 2D context: records the drawn texts and measures the width by the font size. */
export class FakeCanvas {
  texts = [];
  font = '';
  measureText(t) {
    return { width: t.length * Number(/(\d+)px/.exec(this.font)?.[1] || 10) * 0.5 };
  }
  fillText(t) {
    this.texts.push({ text: t, font: this.font });
  }
  fillRect() {}
  strokeRect() {}
  beginPath() {}
  moveTo() {}
  lineTo() {}
  stroke() {}
}

/** Fake Web Worker: keeps the requests; the test answers with `respond` or by calling `say`. */
export class FakeWorker {
  static all = [];
  static respond = null;
  static get current() {
    return FakeWorker.all.at(-1);
  }
  static reset(respond = null) {
    FakeWorker.all = [];
    FakeWorker.respond = respond;
  }
  constructor(url, opts) {
    this.url = String(url);
    this.opts = opts;
    this.requests = [];
    this.terminated = false;
    FakeWorker.all.push(this);
  }
  postMessage(msg) {
    this.requests.push(structuredClone(msg));
    if (FakeWorker.respond) queueMicrotask(() => FakeWorker.respond(this, msg));
  }
  say(data) {
    if (!this.terminated) this.onmessage({ data });
  }
  terminate() {
    this.terminated = true;
  }
}

const defineGlobals = (name, value) =>
  Object.defineProperty(globalThis, name, { value, configurable: true, writable: true });

/**
 * Opens `html` in a new tab.
 * @param opts { url, saved: {key: value}, fetch, withoutStorage }
 * @returns {{window, document, $, $$, importModule, click, type, externalScripts, reloads, downloaded, saved}}
 */
export function openPage(html, opts = {}) {
  tabs += 1;
  const tab = tabs;
  const console = new VirtualConsole();
  const state = { reloads: 0, downloaded: [], prints: 0, scrolls: 0, canvas: null };
  // jsdom neither reloads nor navigates: it tells us here.
  console.on('jsdomError', e => {
    if (/navigation/i.test(e.message)) state.reloads += 1;
  });
  const dom = new JSDOM(html, {
    url: opts.url || 'https://rcjrpaulo.github.io/codigo-do-zero/',
    virtualConsole: console,
    pretendToBeVisual: true,
  });
  const { window } = dom;
  const { document } = window;
  for (const [k, v] of Object.entries(opts.saved || {})) window.localStorage.setItem(k, v);
  if (opts.withoutStorage)
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new Error('blocked');
      },
    });

  window.Element.prototype.scrollIntoView = () => {
    state.scrolls += 1;
  };
  window.print = () => {
    state.prints += 1;
  };
  window.HTMLCanvasElement.prototype.getContext = () => {
    state.canvas = new FakeCanvas();
    return state.canvas;
  };
  window.HTMLCanvasElement.prototype.toDataURL = () =>
    `data:image/png;base64,${Buffer.from('test image').toString('base64')}`;
  URL.createObjectURL = blob => {
    state.downloaded.push({ blob });
    return 'blob:test';
  };
  URL.revokeObjectURL = () => {};
  document.addEventListener('click', ev => {
    if (ev.target.matches?.('a[download]')) {
      state.downloaded.at(-1).name = ev.target.download;
      ev.preventDefault();
    }
  });

  defineGlobals('window', window);
  defineGlobals('document', document);
  defineGlobals('navigator', window.navigator);
  for (const name of ['Node', 'Event', 'CustomEvent']) defineGlobals(name, window[name]);
  defineGlobals('CSS', { escape: s => String(s).replace(/[^a-zA-Z0-9_-]/g, '\\$&') });
  defineGlobals('Worker', opts.Worker || FakeWorker);
  defineGlobals(
    'fetch',
    opts.fetch ||
      (async () => {
        throw new Error('network not expected in this test');
      })
  );

  const $ = s => document.querySelector(s);
  return Object.assign(state, {
    window,
    document,
    $,
    $$: s => [...document.querySelectorAll(s)],
    importModule: file => import(`${JS_ROOT}${file}?tab=${tab}`),
    click(target) {
      const e = typeof target === 'string' ? $(target) : target;
      if (!e) throw new Error(`could not find ${target}`);
      e.click();
    },
    type(area, text) {
      area.value = text;
      area.dispatchEvent(new window.Event('input', { bubbles: true }));
    },
    key(area, key, extra = {}) {
      const ev = new window.KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...extra });
      area.dispatchEvent(ev);
      return ev;
    },
    externalScripts: () =>
      [...document.querySelectorAll('script[src]')]
        .map(s => s.src)
        .filter(s => !s.startsWith('https://rcjrpaulo.github.io/')),
    saved: key => JSON.parse(window.localStorage.getItem(key)),
  });
}

/** Fake fetch that delivers a JSON (or an error response). */
export const jsonFetch =
  (payload, ok = true) =>
  async () => ({ ok, json: async () => structuredClone(payload) });
export const ROOT = fileURLToPath(new URL('../../', import.meta.url));
