// O site divide a origem rcjrpaulo.github.io com outros sites: estas provas garantem que
// só mexemos nas chaves "cdz:" e que nada lido do localStorage é usado sem validação.
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

class ArmazenamentoFalso {
  constructor() {
    this.mapa = new Map();
  }
  get length() {
    return this.mapa.size;
  }
  key(i) {
    return [...this.mapa.keys()][i] ?? null;
  }
  getItem(k) {
    return this.mapa.has(k) ? this.mapa.get(k) : null;
  }
  setItem(k, v) {
    this.mapa.set(String(k), String(v));
  }
  removeItem(k) {
    this.mapa.delete(k);
  }
  clear() {
    throw new Error('localStorage.clear() não pode ser chamado: apagaria dados de outros sites da mesma origem');
  }
}

const eventos = [];
globalThis.window = { localStorage: new ArmazenamentoFalso() };
globalThis.document = {
  dispatchEvent: e => {
    eventos.push(e.type);
    return true;
  },
};
const a = await import('../src/js/armazenamento.js');
const ls = () => globalThis.window.localStorage;

beforeEach(() => {
  globalThis.window.localStorage = new ArmazenamentoFalso();
  eventos.length = 0;
});

test('todas as chaves gravadas começam com o prefixo cdz:', () => {
  a.gravarProgresso({
    v: 1,
    exercicios: { 'aula-a.um': { ok: true, t: 1, em: '2026-12-30' } },
    quizzes: {},
    dias: ['2026-12-30'],
    ultima: 'aula-a',
  });
  a.gravarRascunho('aula-a.um', 'print(1)');
  a.gravarNome('Maria');
  a.gravarConsentimento(false, true);
  const chaves = [...ls().mapa.keys()];
  assert.equal(chaves.length, 4);
  for (const c of chaves) assert.ok(c.startsWith('cdz:'), c);
  assert.equal(a.PREFIXO, 'cdz:');
});

test('apagarTudo remove só as chaves do site e deixa as dos vizinhos de origem', () => {
  ls().setItem('outro-site:carrinho', '{"itens":3}');
  ls().setItem('progresso', 'de outro site');
  ls().setItem('cdzfalso', 'não tem os dois pontos');
  a.gravarProgresso({ v: 1, exercicios: {}, quizzes: {}, dias: [], ultima: null });
  a.gravarRascunho('aula-a.um', 'x = 1');
  a.gravarRascunho('livre.editor', 'y = 2');
  a.gravarNome('Maria');
  a.gravarConsentimento(true, false);
  assert.equal(a.apagarTudo(), 5);
  assert.deepEqual([...ls().mapa.keys()].sort(), ['cdzfalso', 'outro-site:carrinho', 'progresso']);
  assert.equal(a.lerNome(), '');
  assert.equal(a.lerConsentimento(), null);
  assert.ok(eventos.includes('cdz:progresso'));
});

test('valores hostis escritos por outro site da mesma origem são descartados ou limpos', () => {
  ls().setItem(
    'cdz:progresso',
    '{"v":1,"exercicios":{"<img src=x onerror=alert(1)>":{"ok":true,"t":1},"__proto__":{"ok":true,"t":1},"aula-a.um":{"ok":true,"t":1,"em":"<script>"}},"dias":["<svg/onload=alert(1)>"],"ultima":"javascript:alert(1)"}'
  );
  assert.deepEqual(a.lerProgresso(), {
    v: 1,
    exercicios: { 'aula-a.um': { ok: true, t: 1, em: null } },
    quizzes: {},
    dias: [],
    ultima: null,
  });
  ls().setItem('cdz:progresso', 'isto não é JSON');
  assert.deepEqual(a.lerProgresso().exercicios, {});
  ls().setItem('cdz:progresso', '"só um texto"');
  assert.deepEqual(a.lerProgresso().exercicios, {});
  ls().setItem('cdz:progresso', `{"v":1,"lixo":"${'x'.repeat(500000)}"}`);
  assert.deepEqual(a.lerProgresso().dias, []);

  ls().setItem('cdz:nome', '<img src=x onerror=alert(1)>\n' + 'A'.repeat(500));
  assert.ok(!/[<>\n]/.test(a.lerNome()));
  assert.ok(a.lerNome().length <= 60);

  for (const ruim of [
    '{"v":1,"anuncios":"sim","estatisticas":true}',
    '{"v":2,"anuncios":true,"estatisticas":true}',
    '[true,true]',
    'true',
    '{"anuncios":true,"estatisticas":true}',
    'x'.repeat(600),
  ]) {
    ls().setItem('cdz:consentimento', ruim);
    assert.equal(a.lerConsentimento(), null, ruim);
  }
});

test('consentimento gravado guarda as duas escolhas separadas', () => {
  a.gravarConsentimento(false, true);
  const c = a.lerConsentimento();
  assert.equal(c.anuncios, false);
  assert.equal(c.estatisticas, true);
  a.gravarConsentimento(false, false);
  assert.deepEqual([a.lerConsentimento().anuncios, a.lerConsentimento().estatisticas], [false, false]);
});

test('rascunhos: id inválido não vira chave; texto grande demais é recusado', () => {
  assert.equal(a.gravarRascunho('../../x', 'print(1)'), false);
  assert.equal(a.gravarRascunho('__proto__', 'print(1)'), false);
  assert.equal(a.gravarRascunho('aula-a.um', 'x'.repeat(20001)), false);
  assert.equal(ls().length, 0);
  ls().setItem('cdz:rascunho:aula-a.um', 'x'.repeat(30000));
  ls().setItem('cdz:rascunho:<script>', 'alert(1)');
  ls().setItem('cdz:rascunho:aula-b.um', 'ok = True');
  assert.equal(a.lerRascunho('aula-a.um'), null);
  assert.deepEqual(a.todosOsRascunhos(), { 'aula-b.um': 'ok = True' });
});

test('sem localStorage (modo privado ou bloqueado) nada quebra', () => {
  globalThis.window.localStorage = {
    get length() {
      throw new Error('bloqueado');
    },
    getItem() {
      throw new Error('bloqueado');
    },
    setItem() {
      throw new Error('bloqueado');
    },
    removeItem() {
      throw new Error('bloqueado');
    },
    key() {
      throw new Error('bloqueado');
    },
  };
  assert.deepEqual(a.lerProgresso().exercicios, {});
  assert.equal(a.gravarProgresso({ v: 1 }), false);
  assert.equal(a.lerRascunho('aula-a.um'), null);
  assert.equal(a.apagarTudo(), 0);
  assert.equal(a.lerConsentimento(), null);
});

test('sem poder remover (armazenamento só de leitura) o site segue; id inválido e data estranha são ignorados', () => {
  ls().setItem('cdz:nome', 'Ana');
  ls().removeItem = () => {
    throw new Error('só leitura');
  };
  assert.equal(a.apagarTudo(), 1);
  assert.equal(a.lerNome(), 'Ana');
  assert.equal(a.lerRascunho('../x'), null);
  a.removerRascunho('../x');
  ls().setItem('cdz:consentimento', '{"v":1,"anuncios":true,"estatisticas":false,"em":42}');
  assert.deepEqual(a.lerConsentimento(), { anuncios: true, estatisticas: false, em: '' });
});
