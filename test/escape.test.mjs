import { test } from 'node:test';
import assert from 'node:assert/strict';
import { esc, safeUrl, jsonForHtml } from '../src/js/core/escape.js';
import { highlightPython, tokenizePython } from '../src/js/core/highlight.js';

test('esc escapes everything that could become HTML or break out of an attribute', () => {
  assert.equal(esc('<img src=x onerror=alert(1)>'), '&lt;img src=x onerror=alert(1)&gt;');
  assert.equal(esc(`"aspas" & 'apóstrofo'`), '&quot;aspas&quot; &amp; &#39;apóstrofo&#39;');
  assert.equal(esc(null), '');
  assert.equal(esc(undefined), '');
  assert.equal(esc(42), '42');
});

test('safeUrl accepts only internal paths, anchors, http(s) and mailto', () => {
  assert.equal(safeUrl('/python/'), '/python/');
  assert.equal(safeUrl('#ancora'), '#ancora');
  assert.equal(safeUrl('https://docs.python.org/pt-br/3/'), 'https://docs.python.org/pt-br/3/');
  assert.equal(safeUrl('mailto:a@b.com'), 'mailto:a@b.com');
});

test('safeUrl rejects javascript:, data:, URLs without a scheme and tricks with spaces or control characters', () => {
  for (const bad of [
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
    assert.equal(safeUrl(bad), null, `should reject ${JSON.stringify(bad)}`);
  }
});

test('jsonForHtml does not allow closing the <script> tag or opening a comment', () => {
  const html = jsonForHtml({ a: '</script><script>alert(1)</script>', b: '<!--', c: '\u2028' });
  assert.ok(!html.includes('</script>'));
  assert.ok(!html.includes('<!--'));
  assert.ok(!html.includes('<'));
  assert.deepEqual(JSON.parse(html), { a: '</script><script>alert(1)</script>', b: '<!--', c: '\u2028' });
});

test('syntax highlighting escapes the author code and only generates known spans', () => {
  const html = highlightPython(
    'print("<img src=x onerror=alert(1)>")  # </pre><script>x</script>\nx = 1 < 2 and y > 3'
  );
  assert.ok(!/<(?!\/?span\b)/.test(html), html);
  assert.ok(html.includes('&lt;img src=x onerror=alert(1)&gt;'));
  for (const m of html.matchAll(/<span class="([^"]*)">/g)) assert.match(m[1], /^t-(kw|str|com|num|fn|bi)$/);
});

test('the tokenizer rebuilds the original code without losing characters', () => {
  const code = 'def soma(a, b):\n    """doc"""\n    return a + b  # comentário\nprint(f"{soma(1, 2.5)}")\n';
  assert.equal(
    tokenizePython(code)
      .map(t => t.v)
      .join(''),
    code
  );
});

test('tokenizer: comment at the end, escaped or unclosed quotes, empty text', () => {
  const types = c => tokenizePython(c).map(p => [p.t, p.v]);
  assert.deepEqual(types('# fim'), [['com', '# fim']]);
  assert.deepEqual(types('"a\\"b"'), [['str', '"a\\"b"']]);
  assert.deepEqual(types('"aberta\nx'), [
    ['str', '"aberta'],
    ['txt', '\nx'],
  ]);
  assert.deepEqual(types("'''sem fim\n\\"), [['str', "'''sem fim\n\\"]]);
  assert.deepEqual(types(''), []);
  assert.deepEqual(types('def f'), [
    ['kw', 'def'],
    ['txt', ' '],
    ['fn', 'f'],
  ]);
});
