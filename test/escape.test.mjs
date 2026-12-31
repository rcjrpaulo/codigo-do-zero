import { test } from 'node:test';
import assert from 'node:assert/strict';
import { esc, urlSegura, jsonParaHtml } from '../src/js/nucleo/escape.js';
import { realcarPython, tokenizarPython } from '../src/js/nucleo/realce.js';

test('esc escapa tudo o que pode virar HTML ou sair de um atributo', () => {
  assert.equal(esc('<img src=x onerror=alert(1)>'), '&lt;img src=x onerror=alert(1)&gt;');
  assert.equal(esc(`"aspas" & 'apóstrofo'`), '&quot;aspas&quot; &amp; &#39;apóstrofo&#39;');
  assert.equal(esc(null), '');
  assert.equal(esc(undefined), '');
  assert.equal(esc(42), '42');
});

test('urlSegura aceita só caminhos internos, âncoras, http(s) e mailto', () => {
  assert.equal(urlSegura('/python/'), '/python/');
  assert.equal(urlSegura('#ancora'), '#ancora');
  assert.equal(urlSegura('https://docs.python.org/pt-br/3/'), 'https://docs.python.org/pt-br/3/');
  assert.equal(urlSegura('mailto:a@b.com'), 'mailto:a@b.com');
});

test('urlSegura rejeita javascript:, data:, URL sem esquema e truques com espaço ou controle', () => {
  for (const ruim of [
    'javascript:alert(1)',
    'JaVaScRiPt:alert(1)',
    ' javascript:alert(1)',
    'java\tscript:alert(1)',
    'java\nscript:alert(1)',
    'data:text/html,<script>alert(1)</script>',
    'vbscript:msgbox(1)',
    '//evil.example/x',
    '/\\evil.example',
    'file:///etc/passwd',
    'ftp://x',
    '',
    null,
    undefined,
    42,
    {},
    '\u0000/python/',
    'python/',
  ]) {
    assert.equal(urlSegura(ruim), null, `deveria rejeitar ${JSON.stringify(ruim)}`);
  }
});

test('jsonParaHtml não deixa fechar a tag <script> nem abrir comentário', () => {
  const html = jsonParaHtml({ a: '</script><script>alert(1)</script>', b: '<!--', c: '\u2028' });
  assert.ok(!html.includes('</script>'));
  assert.ok(!html.includes('<!--'));
  assert.ok(!html.includes('<'));
  assert.deepEqual(JSON.parse(html), { a: '</script><script>alert(1)</script>', b: '<!--', c: '\u2028' });
});

test('realce de sintaxe escapa o código do autor e só gera spans conhecidos', () => {
  const html = realcarPython('print("<img src=x onerror=alert(1)>")  # </pre><script>x</script>\nx = 1 < 2 and y > 3');
  assert.ok(!/<(?!\/?span\b)/.test(html), html);
  assert.ok(html.includes('&lt;img src=x onerror=alert(1)&gt;'));
  for (const m of html.matchAll(/<span class="([^"]*)">/g)) assert.match(m[1], /^t-(kw|str|com|num|fn|bi)$/);
});

test('tokenizador reconstrói o código original sem perder caracteres', () => {
  const codigo = 'def soma(a, b):\n    """doc"""\n    return a + b  # comentário\nprint(f"{soma(1, 2.5)}")\n';
  assert.equal(
    tokenizarPython(codigo)
      .map(t => t.v)
      .join(''),
    codigo
  );
});

test('tokenizador: comentário no fim, aspas escapadas ou sem fechar, texto vazio', () => {
  const tipos = c => tokenizarPython(c).map(p => [p.t, p.v]);
  assert.deepEqual(tipos('# fim'), [['com', '# fim']]);
  assert.deepEqual(tipos('"a\\"b"'), [['str', '"a\\"b"']]);
  assert.deepEqual(tipos('"aberta\nx'), [
    ['str', '"aberta'],
    ['txt', '\nx'],
  ]);
  assert.deepEqual(tipos("'''sem fim\n\\"), [['str', "'''sem fim\n\\"]]);
  assert.deepEqual(tipos(''), []);
  assert.deepEqual(tipos('def f'), [
    ['kw', 'def'],
    ['txt', ' '],
    ['fn', 'f'],
  ]);
});
