import { test } from 'node:test';
import assert from 'node:assert/strict';
import { markdown, inline, textoPuro, slugificar } from '../scripts/lib/markdown.mjs';
import { separarFrontMatter, conferirMeta, ErroDeConteudo } from '../scripts/lib/frontmatter.mjs';

const ctx = { base: '/codigo-do-zero', codigo: (info, texto) => `<pre data-info="${info}">${texto.replace(/</g, '&lt;')}</pre>` };

test('markdown escapa HTML do autor em parágrafos, listas, tabelas e títulos', () => {
  const html = markdown([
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
    '> [!atencao]',
    '> cuidado <script>x</script>',
  ].join('\n'), ctx);
  assert.ok(!/<script|<img|<iframe|<svg|<b>/i.test(html), html);
  assert.ok(html.includes('&lt;img src=x onerror=alert(1)&gt;'));
});

test('markdown recusa links javascript:, data: e protocolo relativo', () => {
  for (const url of ['javascript:alert(1)', 'JAVASCRIPT:alert(1)', 'data:text/html,x', '//evil.example', 'vbscript:x']) {
    assert.throws(() => markdown(`Veja [aqui](${url}).`, ctx), /link não permitido/, url);
  }
});

test('links internos recebem o basePath e links externos recebem rel seguro', () => {
  assert.equal(inline('[curso](/python/)', ctx), '<a href="/codigo-do-zero/python/">curso</a>');
  const externo = inline('[docs](https://docs.python.org/pt-br/3/)', ctx);
  assert.match(externo, /href="https:\/\/docs\.python\.org\/pt-br\/3\/" rel="noopener noreferrer" target="_blank"/);
  assert.equal(inline('[a"b](/x/?q="><script>)', ctx).includes('<script>'), false);
});

test('inline: código, negrito, itálico e kbd; nada mais vira tag', () => {
  assert.equal(inline('`a < b` e **forte** e *leve* e <kbd>Tab</kbd>'), '<code>a &lt; b</code> e <strong>forte</strong> e <em>leve</em> e <kbd>Tab</kbd>');
  assert.equal(inline('<kbd><img src=x></kbd>'), '&lt;kbd&gt;&lt;img src=x&gt;&lt;/kbd&gt;');
  assert.equal(inline('2 * 3 * 4'), '2 * 3 * 4');
});

test('markdown não aceita título de nível 1 (o h1 é do modelo da página)', () => {
  assert.throws(() => markdown('# Título', ctx));
});

test('blocos de código passam pelo gerador informado, com o texto intacto', () => {
  const html = markdown('Antes\n\n```python erro=NameError\nprint(x)\n```\n\nDepois', ctx);
  assert.ok(html.includes('<pre data-info="python erro=NameError">print(x)</pre>'));
});

test('textoPuro e slugificar', () => {
  assert.equal(textoPuro('## Olá\n\nUse `print()` e veja [o curso](/python/) **agora**.'), 'Olá Use print() e veja o curso agora.');
  assert.equal(slugificar('Função (def) & Ação!'), 'funcao-def-acao');
});

test('front matter: lê texto e listas, recusa o que está fora do formato', () => {
  const { meta, corpo, linhaDoCorpo } = separarFrontMatter('---\ntitulo: "Olá: mundo"\nobjetivos:\n  - um\n  - dois\n---\n\nCorpo', 'x.md');
  assert.deepEqual(meta, { titulo: 'Olá: mundo', objetivos: ['um', 'dois'] });
  assert.equal(corpo.trim(), 'Corpo');
  assert.equal(linhaDoCorpo, 7);
  assert.throws(() => separarFrontMatter('sem front matter', 'x.md'), ErroDeConteudo);
  assert.throws(() => separarFrontMatter('---\ntitulo: a\ntitulo: b\n---\n', 'x.md'), /repetida/);
  assert.throws(() => separarFrontMatter('---\n__proto__: a\n---\n', 'x.md'), /inválida/);
  assert.throws(() => separarFrontMatter('---\n  - solto\n---\n', 'x.md'), /sem uma chave/);
});

test('conferirMeta: chave desconhecida, obrigatória ausente, tipos e limites', () => {
  const esquema = { titulo: { tipo: 'texto', obrigatorio: true, max: 10 }, minutos: { tipo: 'inteiro', min: 5, max: 60 }, nivel: { tipo: 'opcoes', opcoes: ['facil', 'medio'] }, em: { tipo: 'data' } };
  assert.deepEqual(conferirMeta({ titulo: 'Oi', minutos: '15', nivel: 'facil', em: '2026-12-30' }, esquema, 'x.md'), { titulo: 'Oi', minutos: 15, nivel: 'facil', em: '2026-12-30' });
  assert.throws(() => conferirMeta({ titulo: 'Oi', outra: 'x' }, esquema, 'x.md'), /desconhecida/);
  assert.throws(() => conferirMeta({}, esquema, 'x.md'), ErroDeConteudo);
  assert.throws(() => conferirMeta({ titulo: 'longo demais mesmo' }, esquema, 'x.md'), ErroDeConteudo);
  assert.throws(() => conferirMeta({ titulo: 'Oi', minutos: '3' }, esquema, 'x.md'), ErroDeConteudo);
  assert.throws(() => conferirMeta({ titulo: 'Oi', minutos: 'dez' }, esquema, 'x.md'), ErroDeConteudo);
  assert.throws(() => conferirMeta({ titulo: 'Oi', nivel: 'impossivel' }, esquema, 'x.md'), ErroDeConteudo);
  assert.throws(() => conferirMeta({ titulo: 'Oi', em: '2026-02-31' }, esquema, 'x.md'), ErroDeConteudo);
});
