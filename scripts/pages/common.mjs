// Pieces of text that more than one page uses.
import { esc } from '../../src/js/core/escape.js';

export const external = (href, text) =>
  `<a href="${esc(href)}" rel="noopener noreferrer" target="_blank">${esc(text)}<span class="sr-only"> (abre em nova aba)</span></a>`;

export const published = lesson => lesson.meta.status === 'complete';

/** How to contact the site: the e-mail, when there is one, or the address of the contact page. */
export function contactHtml({ config }, url) {
  return config.contactEmail
    ? `<a href="mailto:${esc(config.contactEmail)}">${esc(config.contactEmail)}</a>`
    : `a <a href="${esc(url('/contato/'))}">página de contato</a>`;
}

export const ERASE_BUTTON = `<div class="erase-data" data-erase-data>
<button type="button" class="button button-danger" data-erase>Apagar meus dados deste aparelho</button>
<div class="confirm" data-confirm hidden><p>Isso apaga seu progresso, seus rascunhos de código, o nome do certificado e suas preferências de privacidade neste navegador. Não dá para desfazer.</p><button type="button" class="button button-danger" data-erase-yes>Sim, apagar tudo</button> <button type="button" class="button button-light" data-erase-no>Cancelar</button></div>
<p class="status" role="status" data-erase-status></p>
</div>`;
