import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateConfig } from '../scripts/lib/config.mjs';
import { buildCsp, buildHeaders } from '../scripts/lib/csp.mjs';

const BASE = {
  name: 'Código do Zero',
  baseUrl: 'https://rcjrpaulo.github.io/codigo-do-zero',
  basePath: '/codigo-do-zero',
};

test('default config: everything off', () => {
  const c = validateConfig(BASE);
  assert.equal(c.hasAds, false);
  assert.equal(c.hasAnalytics, false);
  assert.equal(c.hasConsent, false);
  assert.deepEqual(c.affiliates, []);
  assert.equal(c.nonPersonalizedAds, true);
});

test('config refuses values that could inject HTML, a script or a dangerous URL', () => {
  const badOnes = [
    { name: '<script>alert(1)</script>' },
    { baseUrl: 'javascript:alert(1)' },
    { baseUrl: 'https://exemplo.com/"><script>', basePath: '' },
    { basePath: '/x"><script>' },
    { baseUrl: 'https://exemplo.com/outra', basePath: '/codigo-do-zero' },
    { contactEmail: 'a@b.com"><img src=x>' },
    { contactEmail: 'sem-arroba' },
    { adsenseClient: 'ca-pub-123"><script>' },
    { adsenseClient: 'pub-1234567890123456' },
    { ga4Id: 'G-ABC"; alert(1); "' },
    { ga4Id: 'UA-12345-1' },
    { pixKey: 'chave com espaço' },
    { pixKey: '<img src=x onerror=alert(1)>' },
    { adsenseSlots: { content: 'abc' } },
    { adsenseSlots: { other: '1234567890' } },
    { affiliates: { course: { label: 'Curso', url: 'javascript:alert(1)' } } },
    { affiliates: { course: { label: 'Curso', url: 'http://sem-https.example' } } },
    { affiliates: { course: { url: 'https://exemplo.com' } } },
    { affiliates: { 'CHAVE RUIM': { label: 'x', url: 'https://exemplo.com' } } },
  ];
  for (const extra of badOnes)
    assert.throws(() => validateConfig({ ...BASE, ...extra }), /invalid site\.config\.json/, JSON.stringify(extra));
});

test('config accepts a custom domain (empty basePath) and well-formed monetization', () => {
  const c = validateConfig({
    name: 'Código do Zero',
    baseUrl: 'https://codigodozero.example',
    basePath: '',
    contactEmail: 'contato@codigodozero.example',
    adsenseClient: 'ca-pub-1234567890123456',
    adsenseSlots: { content: '1234567890' },
    ga4Id: 'G-ABCDE12345',
    pixKey: 'contato@codigodozero.example',
    affiliates: { book: { label: 'Livro X', url: 'https://loja.example/livro?tag=abc', description: 'Um livro.' } },
  });
  assert.equal(c.hasConsent, true);
  assert.deepEqual(c.affiliates, [
    { key: 'book', url: 'https://loja.example/livro?tag=abc', label: 'Livro X', description: 'Um livro.' },
  ]);
});

test('default CSP: only our own origin, no unsafe-inline, no unsafe-eval, no external domain', () => {
  const c = validateConfig(BASE);
  const csp = buildCsp(c, {});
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
    assert.ok(csp.split('; ').includes(d), `missing "${d}" in: ${csp}`);
  }
  assert.ok(!csp.includes('unsafe-inline'));
  assert.ok(!csp.includes('unsafe-eval'));
  assert.ok(!/https?:/.test(csp));
  assert.ok(!csp.includes('frame-ancestors'), 'frame-ancestors has no effect in <meta>');
});

test("CSP of a page with Python: adds only 'wasm-unsafe-eval'", () => {
  const c = validateConfig(BASE);
  const csp = buildCsp(c, { python: true });
  assert.ok(csp.includes("script-src 'self' 'wasm-unsafe-eval';"));
  assert.ok(!csp.replaceAll("'wasm-unsafe-eval'", '').includes('unsafe-eval'));
  assert.ok(!csp.includes('unsafe-inline'));
  assert.ok(!csp.includes('blob:'));
});

test('Google domains only enter the CSP when AdSense/GA4 are configured', () => {
  const gaOnly = buildCsp(validateConfig({ ...BASE, contactEmail: 'a@b.com', ga4Id: 'G-ABCDE12345' }), {});
  assert.ok(gaOnly.includes('https://www.googletagmanager.com'));
  assert.ok(!gaOnly.includes('googlesyndication'));
  assert.ok(!gaOnly.includes('unsafe-inline'));
  const adsOnly = buildCsp(
    validateConfig({ ...BASE, contactEmail: 'a@b.com', adsenseClient: 'ca-pub-1234567890123456' }),
    {}
  );
  assert.ok(adsOnly.includes('https://pagead2.googlesyndication.com'));
  assert.ok(!adsOnly.includes('googletagmanager'));
  const script = adsOnly.split('; ').find(d => d.startsWith('script-src'));
  assert.ok(!script.includes('unsafe-inline') && !script.includes("'unsafe-eval'"), script);
});

test('_headers has a CSP with frame-ancestors, nosniff, X-Frame-Options, Referrer-Policy, Permissions-Policy and HSTS', () => {
  const h = buildHeaders(validateConfig(BASE));
  assert.ok(h.startsWith('/codigo-do-zero/*\n'));
  for (const snippet of [
    "frame-ancestors 'none'",
    'X-Content-Type-Options: nosniff',
    'X-Frame-Options: DENY',
    'Referrer-Policy: strict-origin-when-cross-origin',
    'Permissions-Policy: ',
    'Strict-Transport-Security: max-age=',
  ]) {
    assert.ok(h.includes(snippet), snippet);
  }
});

test('config without a name uses the site name', () => {
  assert.equal(validateConfig({ ...BASE, name: 7 }).name, 'Código do Zero');
});
