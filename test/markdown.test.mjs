import { test } from 'node:test';
import assert from 'node:assert/strict';
import { markdown, inline, plainText, slugify } from '../scripts/lib/markdown.mjs';
import { splitFrontMatter, validateMeta, ContentError } from '../scripts/lib/frontmatter.mjs';

const ctx = {
  base: '/codigo-do-zero',
  code: (info, text) => `<pre data-info="${info}">${text.replace(/</g, '&lt;')}</pre>`,
};

test('markdown escapes the author HTML in paragraphs, lists, tables and headings', () => {
  const html = markdown(
    [
      '## Título <script>alert(1)</script>',
      '',
      'Texto com <img src=x onerror=alert(1)> e <b>negrito cru</b>.',
      '',
      '- item <iframe src="https://x"></iframe>',
      '',
      '| a | b |',
      '|---|---|',
      '| <svg onload=alert(1)> | ok |',
      '',
      '> [!warning]',
      '> cuidado <script>x</script>',
    ].join('\n'),
    ctx
  );
  assert.ok(!/<script|<img|<iframe|<svg|<b>/i.test(html), html);
  assert.ok(html.includes('&lt;img src=x onerror=alert(1)&gt;'));
});

test('markdown refuses javascript:, data: and protocol-relative links', () => {
  for (const url of [
    'javascript:alert(1)',
    'JAVASCRIPT:alert(1)',
    'data:text/html,x',
    '//evil.example',
    'vbscript:x',
  ]) {
    assert.throws(() => markdown(`Veja [aqui](${url}).`, ctx), /link not allowed/, url);
  }
});

test('internal links get the basePath and external links get a safe rel', () => {
  assert.equal(inline('[curso](/python/)', ctx), '<a href="/codigo-do-zero/python/">curso</a>');
  const external = inline('[docs](https://docs.python.org/pt-br/3/)', ctx);
  assert.match(external, /href="https:\/\/docs\.python\.org\/pt-br\/3\/" rel="noopener noreferrer" target="_blank"/);
  assert.equal(inline('[a"b](/x/?q="><script>)', ctx).includes('<script>'), false);
});

test('inline: code, bold, italic and kbd; nothing else becomes a tag', () => {
  assert.equal(
    inline('`a < b` e **forte** e *leve* e <kbd>Tab</kbd>'),
    '<code>a &lt; b</code> e <strong>forte</strong> e <em>leve</em> e <kbd>Tab</kbd>'
  );
  assert.equal(inline('<kbd><img src=x></kbd>'), '&lt;kbd&gt;&lt;img src=x&gt;&lt;/kbd&gt;');
  assert.equal(inline('2 * 3 * 4'), '2 * 3 * 4');
});

test('markdown does not accept a level 1 heading (the h1 belongs to the page template)', () => {
  assert.throws(() => markdown('# Título', ctx));
});

test('code blocks go through the given generator, with the text intact', () => {
  const html = markdown('Antes\n\n```python error=NameError\nprint(x)\n```\n\nDepois', ctx);
  assert.ok(html.includes('<pre data-info="python error=NameError">print(x)</pre>'));
});

test('plainText and slugify', () => {
  assert.equal(
    plainText('## Olá\n\nUse `print()` e veja [o curso](/python/) **agora**.'),
    'Olá Use print() e veja o curso agora.'
  );
  assert.equal(slugify('Função (def) & Ação!'), 'funcao-def-acao');
});

test('front matter: reads text and lists, refuses what is outside the format', () => {
  const { meta, body, bodyLine } = splitFrontMatter(
    '---\ntitle: "Olá: mundo"\nobjectives:\n  - um\n  - dois\n---\n\nCorpo',
    'x.md'
  );
  assert.deepEqual(meta, { title: 'Olá: mundo', objectives: ['um', 'dois'] });
  assert.equal(body.trim(), 'Corpo');
  assert.equal(bodyLine, 7);
  assert.throws(() => splitFrontMatter('sem front matter', 'x.md'), ContentError);
  assert.throws(() => splitFrontMatter('---\ntitle: a\ntitle: b\n---\n', 'x.md'), /repeated/);
  assert.throws(() => splitFrontMatter('---\n__proto__: a\n---\n', 'x.md'), /invalid/);
  assert.throws(() => splitFrontMatter('---\n  - solto\n---\n', 'x.md'), /without a key/);
});

test('validateMeta: unknown key, missing required key, types and limits', () => {
  const schema = {
    title: { type: 'text', required: true, max: 10 },
    minutes: { type: 'integer', min: 5, max: 60 },
    level: { type: 'options', options: ['easy', 'medio'] },
    date: { type: 'date' },
  };
  assert.deepEqual(validateMeta({ title: 'Oi', minutes: '15', level: 'easy', date: '2026-12-30' }, schema, 'x.md'), {
    title: 'Oi',
    minutes: 15,
    level: 'easy',
    date: '2026-12-30',
  });
  assert.throws(() => validateMeta({ title: 'Oi', other: 'x' }, schema, 'x.md'), /unknown/);
  assert.throws(() => validateMeta({}, schema, 'x.md'), ContentError);
  assert.throws(() => validateMeta({ title: 'longo demais mesmo' }, schema, 'x.md'), ContentError);
  assert.throws(() => validateMeta({ title: 'Oi', minutes: '3' }, schema, 'x.md'), ContentError);
  assert.throws(() => validateMeta({ title: 'Oi', minutes: 'dez' }, schema, 'x.md'), ContentError);
  assert.throws(() => validateMeta({ title: 'Oi', level: 'impossible' }, schema, 'x.md'), ContentError);
  assert.throws(() => validateMeta({ title: 'Oi', date: '2026-02-31' }, schema, 'x.md'), ContentError);
});

test('markdown: lists with continuation, nested list, adjacent lists, horizontal rule, quote and irregular table', () => {
  const html = markdown(
    [
      '1. um',
      '   continua',
      '2. dois',
      '  - filho',
      '    segue o filho',
      '- outra lista',
      '',
      '---',
      '',
      '> citação simples',
      '> segunda linha',
      '',
      '| a | b |',
      '|---|---|',
      '| só uma |',
      '| x \\| y | z |',
      '',
      'parágrafo',
      '- lista colada',
      'fim da lista',
    ].join('\n'),
    ctx
  );
  assert.match(
    html,
    /<ol>\n<li>um continua<\/li>\n<li>dois<ul>\n<li>filho segue o filho<\/li>\n<\/ul>\n<\/li>\n<\/ol>\n<ul>\n<li>outra lista<\/li>/
  );
  assert.match(html, /<hr>\n<blockquote><p>citação simples segunda linha<\/p>\n<\/blockquote>/);
  assert.match(html, /<td>só uma<\/td><td><\/td>/);
  assert.match(html, /<td>x \| y<\/td>/);
  assert.match(html, /<p>parágrafo<\/p>\n<ul>\n<li>lista colada<\/li>\n<\/ul>\n<p>fim da lista<\/p>/);
});

test('markdown: anchors and e-mails do not open a new tab; a link label accepts formatting; code without a generator is escaped', () => {
  assert.equal(inline('[a](#topo) [b](mailto:a@b.com)', ctx), '<a href="#topo">a</a> <a href="mailto:a@b.com">b</a>');
  assert.equal(inline('**veja [y](/z/)**'), '<strong>veja <a href="/z/">y</a></strong>');
  assert.equal(inline('[*a* `b`](/z/)'), '<a href="/z/"><em>a</em> <code>b</code></a>');
  assert.equal(markdown('```\n<b>\n```'), '<pre class="code"><code>&lt;b&gt;</code></pre>\n');
  assert.throws(() => markdown('a\n```python\nx'), /opened on line 2 and never closed/);
});

test('front matter: closing line, comment, empty lists, swapped types, date and minimum size', () => {
  assert.throws(() => splitFrontMatter('---\ntitle: a', 'x.md'), /closing/);
  assert.throws(() => splitFrontMatter('---\nitens:\n  - ""\n---', 'x.md'), /empty list item/);
  assert.deepEqual(splitFrontMatter('---\n# comment\n\ntitle: a\n---', 'x.md').meta, { title: 'a' });
  const schema = {
    items: { type: 'list', min: 2 },
    free: { type: 'list' },
    text: { type: 'text', min: 5 },
    date: { type: 'date' },
  };
  const refuses = (meta, reason) => assert.throws(() => validateMeta(meta, schema, 'x.md'), reason);
  refuses({ items: 'a' }, /must be a list/);
  refuses({ items: ['a'] }, /at least 2/);
  refuses({ text: ['a'] }, /a single value/);
  refuses({ text: 'abc' }, /minimum is 5/);
  refuses({ date: 'ontem' }, /valid date/);
  assert.deepEqual(validateMeta({ free: [] }, schema, 'x.md'), { free: [] });
});

test('a heading without text is refused, instead of freezing the build', () => {
  assert.throws(() => markdown('texto\n\n## \n\nmais'), /heading without text/);
  assert.throws(() => markdown('> ### '), /heading without text/);
});
