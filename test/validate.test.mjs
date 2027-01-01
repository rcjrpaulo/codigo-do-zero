// The validator (npm run validate) against small content with planted problems.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runScript, writeContent } from './support/mini-site.mjs';

test('validate: endless example, too much output, wrong error, filter and glossary', () => {
  const guide =
    '---\ntitle: Ruim\ndescription: Um guia usado apenas pelos testes automáticos do validador de conteúdo do site.\nsummary: Guia.\norder: 3\nupdated: 2026-12-30\n---\n\nTexto.\n\n```python\nwhile True: pass\n```\n\n```python\nwhile True: print("x" * 999)\n```\n\n```python error=TypeError\nprint(y)\n```\n';
  const CONTENT = writeContent('validate', { 'guides/ruim.md': guide, 'exercises/outro-facil.md': null });
  const bad = runScript('validate.mjs', { CONTENT }, ['guides/ruim']);
  assert.equal(bad.code, 1);
  assert.match(bad.text, /took too long \(infinite loop\?\)/);
  assert.match(bad.text, /prints too much text/);
  assert.match(bad.text, /should raise TypeError, but it raised NameError/);
  assert.match(bad.text, /filter "guides\/ruim"\): 0 exercises, 0 tests, 3 runnable examples/);
  const nothing = runScript('validate.mjs', { CONTENT }, ['no-such-file']);
  assert.match(nothing.text, /0 exercises, 0 tests, 0 runnable examples/);
  const extra = runScript('validate.mjs', { CONTENT }, ['exercises/dobro']);
  assert.equal(extra.code, 0, extra.text);
  assert.match(extra.text, /1 exercises, 1 tests/);
  const glossary = runScript('validate.mjs', { CONTENT }, ['glossary']);
  assert.match(glossary.text, /0 exercises, 0 tests, 1 runnable examples/);
});

test('validate: shows the program error and the expected value when the reference solution fails', () => {
  const bad = code =>
    `---\ntitle: Outro fácil\ndescription: Página usada só pelos testes automáticos do site, sobre outro exercício.\ntopic: condicoes\nlevel: easy\n---\n\nMostre 8.\n\n:::hint\nUm.\n:::hint\nDois.\n:::solution\n\`\`\`python\n${code}\n\`\`\`\nExplicação.\n:::test T\n\`\`\`output\n8\n\`\`\`\n`;
  const r = runScript(
    'validate.mjs',
    {
      CONTENT: writeContent('validate-solution', {
        'exercises/outro-facil.md': bad('print(8 / 0)'),
        'exercises/facil-extra.md': bad('print(9)').replace('Outro fácil', 'Fácil extra'),
      }),
    },
    ['facil']
  );
  assert.equal(r.code, 1);
  assert.match(r.text, /ZeroDivisionError: division by zero/);
  assert.match(r.text, /--- expected ---\n8\n--- actual ---\n9/);
});

test('validate: the whole small content passes', () => {
  const r = runScript('validate.mjs', { CONTENT: writeContent('validate-all') });
  assert.equal(r.code, 0, r.text);
  assert.match(r.text, /Complete lessons: 2 \| skeleton lessons: 2/);
  assert.match(r.text, /Checked: 8 exercises, 9 tests/);
});
