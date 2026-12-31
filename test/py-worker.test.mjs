// O Web Worker do Python, carregado no Node com `self` e Pyodide de mentira.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { TMP } from './apoio/mini-site.mjs';

const pasta = join(TMP, 'pyodide-falso');
mkdirSync(pasta, { recursive: true });
writeFileSync(join(pasta, 'pyodide.mjs'), 'export const loadPyodide = (op) => globalThis.pyodideFalso(op);\n');
after(() => rmSync(pasta, { recursive: true, force: true }));
const CONFIG = { pyodide: `${pathToFileURL(pasta).href}/`, harness: 'https://site.example/harness.py' };

let n = 0;
/** Sobe um worker novo. `executar` faz o papel de executar_json do harness. */
async function subir({ executar = () => '{}', respostaDoHarness = { ok: true, text: async () => 'HARNESS' } } = {}) {
  const mensagens = [];
  const rodados = [];
  const prototipo = {
    fetch: () => 'rede',
    WebSocket: class {},
    get indexedDB() {
      return 'banco';
    },
  };
  const self = Object.assign(Object.create(prototipo), {
    postMessage: m => mensagens.push(structuredClone(m)),
    importScripts: () => {},
  });
  Object.defineProperty(self, 'caches', { value: 'preso', configurable: false });
  globalThis.self = self;
  globalThis.fetch = async url => {
    assert.equal(url, CONFIG.harness);
    return respostaDoHarness;
  };
  globalThis.pyodideFalso = async ({ indexURL }) => {
    assert.equal(indexURL, CONFIG.pyodide);
    return { runPython: c => rodados.push(c), globals: { get: nome => (nome === 'executar_json' ? executar : null) } };
  };
  n += 1;
  await import(`../src/js/py-worker.js?worker=${n}`);
  return { self, mensagens, rodados, enviar: data => self.onmessage({ data: { config: CONFIG, ...data } }) };
}

test('rodar: carrega o Python uma vez, junta a saída em lotes e devolve o resultado', async () => {
  const pedidos = [];
  const w = await subir({
    executar: (pedido, emitir) => {
      pedidos.push(JSON.parse(pedido));
      emitir('saida', 'a');
      emitir('saida', 'b');
      emitir('aviso', 'c');
      return '{"saida":"ab"}';
    },
  });
  await w.enviar({ tipo: 'rodar', id: 7, pedido: { codigo: 'x' } });
  assert.deepEqual(w.rodados, ['HARNESS']);
  assert.deepEqual(w.mensagens, [
    { tipo: 'carregando' },
    { tipo: 'pronto' },
    { tipo: 'inicio', id: 7, indice: 0 },
    {
      tipo: 'eventos',
      id: 7,
      eventos: [
        ['saida', 'ab'],
        ['aviso', 'c'],
      ],
    },
    { tipo: 'fim', id: 7, resultado: { saida: 'ab' } },
  ]);
  w.mensagens.length = 0;
  await w.enviar({ tipo: 'rodar', id: 8, pedido: { codigo: 'y' } });
  assert.equal(w.mensagens[0].tipo, 'inicio', 'não carrega de novo');
  assert.deepEqual(
    pedidos.map(p => p.codigo),
    ['x', 'y']
  );
});

test('saída longa sai em mais de um lote, sem perder texto; programa mudo não manda lote vazio', async () => {
  const w = await subir({
    executar: (_, emitir) => {
      for (let i = 0; i < 3; i += 1) emitir('saida', 'x'.repeat(3000));
      return '{}';
    },
  });
  await w.enviar({ tipo: 'rodar', id: 1, pedido: {} });
  const lotes = w.mensagens.filter(m => m.tipo === 'eventos');
  assert.deepEqual(
    lotes.map(l => l.eventos[0][1].length),
    [6000, 3000]
  );
  const mudo = await subir();
  await mudo.enviar({ tipo: 'rodar', id: 1, pedido: {} });
  assert.equal(
    mudo.mensagens.some(m => m.tipo === 'eventos'),
    false
  );
});

test('testar: um resultado por teste, na ordem', async () => {
  const w = await subir({ executar: p => JSON.stringify({ saida: JSON.parse(p).codigo }) });
  await w.enviar({ tipo: 'testar', id: 3, pedidos: [{ codigo: 'um' }, { codigo: 'dois' }] });
  assert.deepEqual(w.mensagens.slice(2), [
    { tipo: 'inicio', id: 3, indice: 0 },
    { tipo: 'teste', id: 3, indice: 0, resultado: { saida: 'um' } },
    { tipo: 'inicio', id: 3, indice: 1 },
    { tipo: 'teste', id: 3, indice: 1, resultado: { saida: 'dois' } },
    { tipo: 'fim', id: 3 },
  ]);
  const antes = w.mensagens.length;
  await w.enviar({ tipo: 'inventado', id: 4 });
  assert.equal(w.mensagens.length, antes, 'pedido desconhecido é ignorado');
});

test('depois de carregar, o código do aluno fica sem rede nem armazenamento', async () => {
  const w = await subir();
  assert.equal(w.self.fetch(), 'rede');
  await w.enviar({ tipo: 'rodar', id: 1, pedido: {} });
  for (const nome of ['fetch', 'WebSocket', 'indexedDB', 'importScripts']) assert.equal(w.self[nome], undefined, nome);
  assert.throws(
    () => {
      'use strict';
      w.self.fetch = () => {};
    },
    TypeError,
    'não dá para colocar de volta'
  );
  assert.equal(w.self.caches, 'preso', 'propriedade que o navegador não deixa trocar não derruba o worker');
});

test('falhas viram mensagem curta: harness fora do ar, erro do Python e exceção que não é Error', async () => {
  const semHarness = await subir({ respostaDoHarness: { ok: false } });
  await semHarness.enviar({ tipo: 'rodar', id: 1, pedido: {} });
  assert.deepEqual(semHarness.mensagens.at(-1), {
    tipo: 'falha',
    id: 1,
    mensagem: 'não foi possível baixar o harness',
  });
  const longo = await subir({
    executar: () => {
      throw new Error('e'.repeat(900));
    },
  });
  await longo.enviar({ tipo: 'rodar', id: 2, pedido: {} });
  assert.equal(longo.mensagens.at(-1).mensagem.length, 300);
  const texto = await subir({
    executar: () => {
      throw 'só texto';
    },
  });
  await texto.enviar({ tipo: 'testar', id: 3, pedidos: [{}] });
  assert.deepEqual(texto.mensagens.at(-1), { tipo: 'falha', id: 3, mensagem: 'só texto' });
});
