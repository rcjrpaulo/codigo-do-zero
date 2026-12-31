// HTML de um exercício: enunciado, editor, testes, dicas, solução e os dados que o navegador usa para corrigir.
import { esc, jsonParaHtml } from '../../../src/js/nucleo/escape.js';
import { realcarPython } from '../../../src/js/nucleo/realce.js';

function testeHtml(t) {
  const partes = [];
  for (const [nome, conteudo] of Object.entries(t.arquivos))
    partes.push(`<dt>Arquivo <code>${esc(nome)}</code></dt><dd><pre class="saida">${esc(conteudo)}</pre></dd>`);
  if (t.entrada.length) partes.push(`<dt>Entradas</dt><dd><pre class="saida">${esc(t.entrada.join('\n'))}</pre></dd>`);
  if (t.saida !== undefined)
    partes.push(
      `<dt>${t.modo === 'contem' ? 'A saída precisa conter' : 'Saída esperada'}</dt><dd><pre class="saida">${esc(t.saida)}</pre></dd>`
    );
  if (t.chamada !== undefined)
    partes.push(
      `<dt>Depois de rodar o seu código</dt><dd><code>${esc(t.chamada)}</code> precisa valer <code>${esc(t.esperado)}</code></dd>`
    );
  for (const [nome, conteudo] of Object.entries(t.arquivosEsperados))
    partes.push(
      `<dt>Arquivo <code>${esc(nome)}</code> no final</dt><dd><pre class="saida">${esc(conteudo)}</pre></dd>`
    );
  return `<li><p class="teste-nome">${esc(t.nome)}</p><dl>${partes.join('')}</dl></li>`;
}

/** O que o navegador precisa para corrigir: só entram as chaves que o teste usa. */
function dadosParaCorrecao(ex) {
  return {
    id: ex.idGlobal,
    inicial: ex.inicial,
    testes: ex.testes.map(t => ({
      nome: t.nome,
      entrada: t.entrada,
      modo: t.modo,
      ...(t.saida !== undefined ? { saida: t.saida } : {}),
      ...(t.chamada !== undefined ? { chamada: t.chamada, esperado: t.esperado } : {}),
      ...(Object.keys(t.arquivos).length ? { arquivos: t.arquivos } : {}),
      ...(Object.keys(t.arquivosEsperados).length ? { arquivosEsperados: t.arquivosEsperados } : {}),
      ...(t.semente !== undefined ? { semente: t.semente } : {}),
    })),
  };
}

export function criarExercicio(site, md) {
  function exercicioHtml(ex, op = {}) {
    site.usouPython = true;
    const h = op.semTitulo ? null : op.nivel || 'h3';
    const usaEntrada = ex.testes.some(t => t.entrada.length);
    return `<section class="exercicio" id="exercicio-${esc(ex.id)}" data-exercicio="${esc(ex.idGlobal)}"${op.solucaoLivre ? ' data-solucao-livre' : ''}>
${h ? `<header class="exercicio-topo"><p class="exercicio-num">Exercício ${op.numero}</p><${h}>${esc(ex.titulo)}</${h}></header>` : ''}
<div class="enunciado prosa">${md(ex.enunciado)}</div>
<div class="lab" data-lab="exercicio"${usaEntrada ? ' data-usa-entrada' : ''}>
<p class="rotulo-codigo">${ex.inicial.trim() ? 'Código inicial' : 'Seu código'}</p>
<pre class="codigo" tabindex="0"><code class="py">${ex.inicial.trim() ? realcarPython(ex.inicial) : '# Escreva aqui o seu código'}</code></pre>
<noscript><p class="aviso-noscript">Para rodar e corrigir o código nesta página, ative o JavaScript do navegador. As dicas e a solução comentada abaixo funcionam sem ele.</p></noscript>
</div>
<details class="testes-lista"><summary>Ver ${ex.testes.length === 1 ? 'o teste' : `os ${ex.testes.length} testes`} da correção</summary><ol>${ex.testes.map(testeHtml).join('')}</ol></details>
<div class="dicas">${ex.dicas.map((d, i) => `<details class="dica"><summary>Dica ${i + 1} de ${ex.dicas.length}</summary><div class="prosa">${md(d)}</div></details>`).join('')}</div>
<details class="solucao"><summary>Solução comentada</summary><div class="solucao-corpo"><pre class="codigo" tabindex="0"><code class="py">${realcarPython(ex.solucao.codigo)}</code></pre><div class="prosa">${md(ex.solucao.explicacao)}</div></div></details>
<script type="application/json" class="dados-exercicio">${jsonParaHtml(dadosParaCorrecao(ex))}</script>
</section>\n`;
  }

  return exercicioHtml;
}
