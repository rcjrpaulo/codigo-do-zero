// Blocks that appear inside the pages: quiz, frequently asked questions, ad, support and affiliates.
import { esc } from '../../../src/js/core/escape.js';
import { blocksText } from '../markdown.mjs';

export function createBlocks(config, mdInline) {
  function quizHtml(quiz, lessonSlug) {
    return `<section class="quiz" data-quiz="${esc(lessonSlug)}" aria-labelledby="quiz-titulo">
<h2 id="quiz-titulo">Mini-quiz</h2>
<p class="quiz-intro">Responda para fixar. Não vale nota e você pode tentar de novo.</p>
${quiz.questions
  .map(
    (p, i) => `<div class="quiz-question" data-correct="${p.correct}">
<fieldset><legend><span class="quiz-num">${i + 1}.</span> ${mdInline(p.question)}</legend>
${p.options.map((o, k) => `<label class="quiz-option"><input type="radio" name="quiz-${i}" value="${k}"> <span>${mdInline(o)}</span></label>`).join('\n')}
</fieldset>
<p class="quiz-feedback" role="status" hidden></p>
<details class="quiz-answer"><summary>Ver resposta</summary><p><strong>Resposta:</strong> ${mdInline(p.options[p.correct])}. ${mdInline(p.explanation)}</p></details>
</div>`
  )
  .join('\n')}
</section>\n`;
  }

  function faqHtml(items, title = 'Perguntas frequentes') {
    return `<section class="faq"><h2 id="perguntas-frequentes">${esc(title)}</h2>${items.map(it => `<details><summary>${mdInline(it.question)}</summary><p>${mdInline(it.answer)}</p></details>`).join('\n')}</section>\n`;
  }
  const faqJsonLd = items => ({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map(it => ({
      '@type': 'Question',
      name: blocksText([{ type: 'lines', lines: [it.question] }]),
      acceptedAnswer: { '@type': 'Answer', text: blocksText([{ type: 'lines', lines: [it.answer] }]) },
    })),
  });

  function ad(position) {
    if (!config.hasAds || !config.adsenseSlots[position]) return '';
    return `<aside class="ad-slot" data-ad-slot="${esc(config.adsenseSlots[position])}" aria-label="Publicidade" hidden><p class="ad-label">Publicidade</p></aside>`;
  }

  function support() {
    if (!config.pixKey) return '';
    return `<section class="support" aria-labelledby="apoio-titulo"><h2 id="apoio-titulo">Apoie o projeto</h2><p>O ${esc(config.name)} é gratuito. Se ele te ajudou e você quiser contribuir com qualquer valor, a chave Pix é:</p><p class="pix"><code id="pix-chave">${esc(config.pixKey)}</code> <button type="button" class="button button-light" data-copy="#pix-chave">Copiar chave</button> <span class="copied" role="status"></span></p><p class="note">A contribuição é voluntária e não dá acesso a nada extra: todo o conteúdo continua aberto para todos.</p></section>`;
  }

  function affiliates() {
    if (!config.affiliates.length) return '';
    return `<section class="affiliates" aria-labelledby="afiliados-titulo"><h2 id="afiliados-titulo">Indicações</h2><p class="note">Os links abaixo são <strong>links de afiliado</strong>: se você comprar por eles, o site pode receber uma comissão, sem custo extra para você.</p><ul>${config.affiliates.map(a => `<li><a href="${esc(a.url)}" rel="sponsored noopener noreferrer" target="_blank">${esc(a.label)}</a> <span class="badge-affiliate">link de afiliado</span>${a.description ? `<br><span class="note">${esc(a.description)}</span>` : ''}</li>`).join('')}</ul></section>`;
  }

  return { quizHtml, faqHtml, faqJsonLd, ad, support, affiliates };
}
