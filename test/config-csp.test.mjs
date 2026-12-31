import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conferirConfig } from '../scripts/lib/config.mjs';
import { montarCsp, montarHeaders } from '../scripts/lib/csp.mjs';

const BASE = {
  nome: 'Código do Zero',
  baseUrl: 'https://rcjrpaulo.github.io/codigo-do-zero',
  basePath: '/codigo-do-zero',
};

test('config padrão: tudo desligado', () => {
  const c = conferirConfig(BASE);
  assert.equal(c.temAnuncios, false);
  assert.equal(c.temEstatisticas, false);
  assert.equal(c.temConsentimento, false);
  assert.deepEqual(c.afiliados, []);
  assert.equal(c.anunciosNaoPersonalizados, true);
});

test('config recusa valores que poderiam injetar HTML, script ou URL perigosa', () => {
  const ruins = [
    { nome: '<script>alert(1)</script>' },
    { baseUrl: 'javascript:alert(1)' },
    { baseUrl: 'https://exemplo.com/"><script>', basePath: '' },
    { basePath: '/x"><script>' },
    { baseUrl: 'https://exemplo.com/outra', basePath: '/codigo-do-zero' },
    { emailContato: 'a@b.com"><img src=x>' },
    { emailContato: 'sem-arroba' },
    { adsenseClient: 'ca-pub-123"><script>' },
    { adsenseClient: 'pub-1234567890123456' },
    { ga4Id: 'G-ABC"; alert(1); "' },
    { ga4Id: 'UA-12345-1' },
    { pixChave: 'chave com espaço' },
    { pixChave: '<img src=x onerror=alert(1)>' },
    { adsenseSlots: { conteudo: 'abc' } },
    { adsenseSlots: { outro: '1234567890' } },
    { afiliados: { curso: { rotulo: 'Curso', url: 'javascript:alert(1)' } } },
    { afiliados: { curso: { rotulo: 'Curso', url: 'http://sem-https.example' } } },
    { afiliados: { curso: { url: 'https://exemplo.com' } } },
    { afiliados: { 'CHAVE RUIM': { rotulo: 'x', url: 'https://exemplo.com' } } },
  ];
  for (const extra of ruins)
    assert.throws(() => conferirConfig({ ...BASE, ...extra }), /site\.config\.json inválido/, JSON.stringify(extra));
});

test('config aceita domínio próprio (basePath vazio) e monetização bem formada', () => {
  const c = conferirConfig({
    nome: 'Código do Zero',
    baseUrl: 'https://codigodozero.example',
    basePath: '',
    emailContato: 'contato@codigodozero.example',
    adsenseClient: 'ca-pub-1234567890123456',
    adsenseSlots: { conteudo: '1234567890' },
    ga4Id: 'G-ABCDE12345',
    pixChave: 'contato@codigodozero.example',
    afiliados: { livro: { rotulo: 'Livro X', url: 'https://loja.example/livro?tag=abc', descricao: 'Um livro.' } },
  });
  assert.equal(c.temConsentimento, true);
  assert.deepEqual(c.afiliados, [
    { chave: 'livro', url: 'https://loja.example/livro?tag=abc', rotulo: 'Livro X', descricao: 'Um livro.' },
  ]);
});

test('CSP padrão: só a própria origem, sem unsafe-inline, sem unsafe-eval, sem domínio externo', () => {
  const c = conferirConfig(BASE);
  const csp = montarCsp(c, {});
  for (const d of [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-src 'none'",
    "connect-src 'self'",
    "worker-src 'self'",
  ]) {
    assert.ok(csp.split('; ').includes(d), `falta "${d}" em: ${csp}`);
  }
  assert.ok(!csp.includes('unsafe-inline'));
  assert.ok(!csp.includes('unsafe-eval'));
  assert.ok(!/https?:/.test(csp));
  assert.ok(!csp.includes('frame-ancestors'), 'frame-ancestors não vale em <meta>');
});

test("CSP de página com Python: acrescenta só 'wasm-unsafe-eval'", () => {
  const c = conferirConfig(BASE);
  const csp = montarCsp(c, { python: true });
  assert.ok(csp.includes("script-src 'self' 'wasm-unsafe-eval';"));
  assert.ok(!csp.replaceAll("'wasm-unsafe-eval'", '').includes('unsafe-eval'));
  assert.ok(!csp.includes('unsafe-inline'));
  assert.ok(!csp.includes('blob:'));
});

test('domínios do Google só entram na CSP quando AdSense/GA4 estão configurados', () => {
  const soGa = montarCsp(conferirConfig({ ...BASE, emailContato: 'a@b.com', ga4Id: 'G-ABCDE12345' }), {});
  assert.ok(soGa.includes('https://www.googletagmanager.com'));
  assert.ok(!soGa.includes('googlesyndication'));
  assert.ok(!soGa.includes('unsafe-inline'));
  const soAds = montarCsp(
    conferirConfig({ ...BASE, emailContato: 'a@b.com', adsenseClient: 'ca-pub-1234567890123456' }),
    {}
  );
  assert.ok(soAds.includes('https://pagead2.googlesyndication.com'));
  assert.ok(!soAds.includes('googletagmanager'));
  const script = soAds.split('; ').find(d => d.startsWith('script-src'));
  assert.ok(!script.includes('unsafe-inline') && !script.includes("'unsafe-eval'"), script);
});

test('_headers traz CSP com frame-ancestors, nosniff, X-Frame-Options, Referrer-Policy, Permissions-Policy e HSTS', () => {
  const h = montarHeaders(conferirConfig(BASE));
  assert.ok(h.startsWith('/codigo-do-zero/*\n'));
  for (const trecho of [
    "frame-ancestors 'none'",
    'X-Content-Type-Options: nosniff',
    'X-Frame-Options: DENY',
    'Referrer-Policy: strict-origin-when-cross-origin',
    'Permissions-Policy: ',
    'Strict-Transport-Security: max-age=',
  ]) {
    assert.ok(h.includes(trecho), trecho);
  }
});

test('config sem nome usa o nome do site', () => {
  assert.equal(conferirConfig({ ...BASE, nome: 7 }).nome, 'Código do Zero');
});
