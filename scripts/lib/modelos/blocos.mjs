// Blocos que aparecem dentro das páginas: quiz, perguntas frequentes, anúncio, apoio e afiliados.
import { esc } from '../../../src/js/nucleo/escape.js';
import { textoDeBlocos } from '../markdown.mjs';

export function criarBlocos(config, mdInline) {
  function quizHtml(quiz, slugAula) {
    return `<section class="quiz" data-quiz="${esc(slugAula)}" aria-labelledby="quiz-titulo">
<h2 id="quiz-titulo">Mini-quiz</h2>
<p class="quiz-intro">Responda para fixar. Não vale nota e você pode tentar de novo.</p>
${quiz.perguntas
  .map(
    (p, i) => `<div class="quiz-pergunta" data-certa="${p.certa}">
<fieldset><legend><span class="quiz-num">${i + 1}.</span> ${mdInline(p.pergunta)}</legend>
${p.opcoes.map((o, k) => `<label class="quiz-opcao"><input type="radio" name="quiz-${i}" value="${k}"> <span>${mdInline(o)}</span></label>`).join('\n')}
</fieldset>
<p class="quiz-retorno" role="status" hidden></p>
<details class="quiz-resposta"><summary>Ver resposta</summary><p><strong>Resposta:</strong> ${mdInline(p.opcoes[p.certa])}. ${mdInline(p.explicacao)}</p></details>
</div>`
  )
  .join('\n')}
</section>\n`;
  }

  function faqHtml(itens, titulo = 'Perguntas frequentes') {
    return `<section class="faq"><h2 id="perguntas-frequentes">${esc(titulo)}</h2>${itens.map(it => `<details><summary>${mdInline(it.pergunta)}</summary><p>${mdInline(it.resposta)}</p></details>`).join('\n')}</section>\n`;
  }
  const faqJsonLd = itens => ({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: itens.map(it => ({
      '@type': 'Question',
      name: textoDeBlocos([{ tipo: 'linhas', linhas: [it.pergunta] }]),
      acceptedAnswer: { '@type': 'Answer', text: textoDeBlocos([{ tipo: 'linhas', linhas: [it.resposta] }]) },
    })),
  });

  function anuncio(posicao) {
    if (!config.temAnuncios || !config.adsenseSlots[posicao]) return '';
    return `<aside class="ad-slot" data-ad-slot="${esc(config.adsenseSlots[posicao])}" aria-label="Publicidade" hidden><p class="ad-rotulo">Publicidade</p></aside>`;
  }

  function apoio() {
    if (!config.pixChave) return '';
    return `<section class="apoio" aria-labelledby="apoio-titulo"><h2 id="apoio-titulo">Apoie o projeto</h2><p>O ${esc(config.nome)} é gratuito. Se ele te ajudou e você quiser contribuir com qualquer valor, a chave Pix é:</p><p class="pix"><code id="pix-chave">${esc(config.pixChave)}</code> <button type="button" class="botao botao-leve" data-copiar="#pix-chave">Copiar chave</button> <span class="copiado" role="status"></span></p><p class="nota">A contribuição é voluntária e não dá acesso a nada extra: todo o conteúdo continua aberto para todos.</p></section>`;
  }

  function afiliados() {
    if (!config.afiliados.length) return '';
    return `<section class="afiliados" aria-labelledby="afiliados-titulo"><h2 id="afiliados-titulo">Indicações</h2><p class="nota">Os links abaixo são <strong>links de afiliado</strong>: se você comprar por eles, o site pode receber uma comissão, sem custo extra para você.</p><ul>${config.afiliados.map(a => `<li><a href="${esc(a.url)}" rel="sponsored noopener noreferrer" target="_blank">${esc(a.rotulo)}</a> <span class="selo-afiliado">link de afiliado</span>${a.descricao ? `<br><span class="nota">${esc(a.descricao)}</span>` : ''}</li>`).join('')}</ul></section>`;
  }

  return { quizHtml, faqHtml, faqJsonLd, anuncio, apoio, afiliados };
}
