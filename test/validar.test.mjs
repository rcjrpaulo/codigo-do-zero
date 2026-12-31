// O validador (npm run validar) contra conteúdo pequeno com problemas plantados.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rodarScript, gravarConteudo } from './apoio/mini-site.mjs';

test('validar: exemplo sem fim, saída demais, erro trocado, filtro e glossário', () => {
  const guia =
    '---\ntitulo: Ruim\ndescricao: Um guia usado apenas pelos testes automáticos do validador de conteúdo do site.\nresumo: Guia.\nordem: 3\natualizado: 2026-12-30\n---\n\nTexto.\n\n```python\nwhile True: pass\n```\n\n```python\nwhile True: print("x" * 999)\n```\n\n```python erro=TypeError\nprint(y)\n```\n';
  const CONTEUDO = gravarConteudo('validar', { 'guias/ruim.md': guia, 'exercicios/outro-facil.md': null });
  const ruim = rodarScript('validar.mjs', { CONTEUDO }, ['guias/ruim']);
  assert.equal(ruim.codigo, 1);
  assert.match(ruim.texto, /demorou demais \(laço infinito\?\)/);
  assert.match(ruim.texto, /imprime texto demais/);
  assert.match(ruim.texto, /deveria dar TypeError, mas deu NameError/);
  assert.match(ruim.texto, /filtro "guias\/ruim"\): 0 exercícios, 0 testes, 3 exemplos/);
  const nada = rodarScript('validar.mjs', { CONTEUDO }, ['nenhum-arquivo']);
  assert.match(nada.texto, /0 exercícios, 0 testes, 0 exemplos/);
  const extra = rodarScript('validar.mjs', { CONTEUDO }, ['exercicios/dobro']);
  assert.equal(extra.codigo, 0, extra.texto);
  assert.match(extra.texto, /1 exercícios, 1 testes/);
  const glossario = rodarScript('validar.mjs', { CONTEUDO }, ['glossario']);
  assert.match(glossario.texto, /0 exercícios, 0 testes, 1 exemplos/);
});

test('validar: mostra erro do programa e valor esperado quando a solução de referência falha', () => {
  const ruim = codigo =>
    `---\ntitulo: Outro fácil\ndescricao: Página usada só pelos testes automáticos do site, sobre outro exercício.\nassunto: condicoes\nnivel: facil\n---\n\nMostre 8.\n\n:::dica\nUm.\n:::dica\nDois.\n:::solucao\n\`\`\`python\n${codigo}\n\`\`\`\nExplicação.\n:::teste T\n\`\`\`saida\n8\n\`\`\`\n`;
  const r = rodarScript(
    'validar.mjs',
    {
      CONTEUDO: gravarConteudo('validar-solucao', {
        'exercicios/outro-facil.md': ruim('print(8 / 0)'),
        'exercicios/facil-extra.md': ruim('print(9)').replace('Outro fácil', 'Fácil extra'),
      }),
    },
    ['facil']
  );
  assert.equal(r.codigo, 1);
  assert.match(r.texto, /ZeroDivisionError: division by zero/);
  assert.match(r.texto, /--- esperado ---\n8\n--- obtido ---\n9/);
});

test('validar: conteúdo pequeno inteiro passa', () => {
  const r = rodarScript('validar.mjs', { CONTEUDO: gravarConteudo('validar-tudo') });
  assert.equal(r.codigo, 0, r.texto);
  assert.match(r.texto, /Aulas completas: 2 \| aulas em esqueleto: 2/);
  assert.match(r.texto, /Conferidos: 8 exercícios, 9 testes/);
});
