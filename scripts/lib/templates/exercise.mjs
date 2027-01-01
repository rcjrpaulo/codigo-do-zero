// HTML of an exercise: statement, editor, test cases, hints, solution and the data the browser uses to grade.
import { esc, jsonForHtml } from '../../../src/js/core/escape.js';
import { highlightPython } from '../../../src/js/core/highlight.js';

function testCaseHtml(t) {
  const parts = [];
  for (const [name, content] of Object.entries(t.files))
    parts.push(`<dt>Arquivo <code>${esc(name)}</code></dt><dd><pre class="output">${esc(content)}</pre></dd>`);
  if (t.input.length) parts.push(`<dt>Entradas</dt><dd><pre class="output">${esc(t.input.join('\n'))}</pre></dd>`);
  if (t.output !== undefined)
    parts.push(
      `<dt>${t.mode === 'contains' ? 'A saída precisa conter' : 'Saída esperada'}</dt><dd><pre class="output">${esc(t.output)}</pre></dd>`
    );
  if (t.call !== undefined)
    parts.push(
      `<dt>Depois de rodar o seu código</dt><dd><code>${esc(t.call)}</code> precisa valer <code>${esc(t.expected)}</code></dd>`
    );
  for (const [name, content] of Object.entries(t.expectedFiles))
    parts.push(`<dt>Arquivo <code>${esc(name)}</code> no final</dt><dd><pre class="output">${esc(content)}</pre></dd>`);
  return `<li><p class="test-case-name">${esc(t.name)}</p><dl>${parts.join('')}</dl></li>`;
}

/** What the browser needs to grade: only the keys that the test case uses go in. */
function gradingData(ex) {
  return {
    id: ex.globalId,
    starter: ex.starter,
    testCases: ex.testCases.map(t => ({
      name: t.name,
      input: t.input,
      mode: t.mode,
      ...(t.output !== undefined ? { output: t.output } : {}),
      ...(t.call !== undefined ? { call: t.call, expected: t.expected } : {}),
      ...(Object.keys(t.files).length ? { files: t.files } : {}),
      ...(Object.keys(t.expectedFiles).length ? { expectedFiles: t.expectedFiles } : {}),
      ...(t.seed !== undefined ? { seed: t.seed } : {}),
    })),
  };
}

export function createExercise(site, md) {
  function exerciseHtml(ex, opts = {}) {
    site.usedPython = true;
    const h = opts.withoutTitle ? null : opts.level || 'h3';
    const usesInput = ex.testCases.some(t => t.input.length);
    return `<section class="exercise" id="exercicio-${esc(ex.id)}" data-exercise="${esc(ex.globalId)}"${opts.solutionUnlocked ? ' data-solution-unlocked' : ''}>
${h ? `<header class="exercise-header"><p class="exercise-num">Exercício ${opts.number}</p><${h}>${esc(ex.title)}</${h}></header>` : ''}
<div class="statement prose">${md(ex.statement)}</div>
<div class="lab" data-lab="exercise"${usesInput ? ' data-uses-input' : ''}>
<p class="code-label">${ex.starter.trim() ? 'Código inicial' : 'Seu código'}</p>
<pre class="code" tabindex="0"><code class="py">${ex.starter.trim() ? highlightPython(ex.starter) : '# Escreva aqui o seu código'}</code></pre>
<noscript><p class="noscript-notice">Para rodar e corrigir o código nesta página, ative o JavaScript do navegador. As dicas e a solução comentada abaixo funcionam sem ele.</p></noscript>
</div>
<details class="test-cases-list"><summary>Ver ${ex.testCases.length === 1 ? 'o teste' : `os ${ex.testCases.length} testes`} da correção</summary><ol>${ex.testCases.map(testCaseHtml).join('')}</ol></details>
<div class="hints">${ex.hints.map((d, i) => `<details class="hint"><summary>Dica ${i + 1} de ${ex.hints.length}</summary><div class="prose">${md(d)}</div></details>`).join('')}</div>
<details class="solution"><summary>Solução comentada</summary><div class="solution-body"><pre class="code" tabindex="0"><code class="py">${highlightPython(ex.solution.code)}</code></pre><div class="prose">${md(ex.solution.explanation)}</div></div></details>
<script type="application/json" class="exercise-data">${jsonForHtml(gradingData(ex))}</script>
</section>\n`;
  }

  return exerciseHtml;
}
