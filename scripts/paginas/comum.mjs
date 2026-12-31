// Pedaços de texto que mais de uma página usa.
import { esc } from '../../src/js/nucleo/escape.js';

export const externo = (href, texto) =>
  `<a href="${esc(href)}" rel="noopener noreferrer" target="_blank">${esc(texto)}<span class="so-leitor"> (abre em nova aba)</span></a>`;

export const publicada = aula => aula.meta.status === 'completo';

/** Como falar com o site: o e-mail, quando existe, ou o endereço da página de contato. */
export function comoFalar({ config }, url) {
  return config.emailContato
    ? `<a href="mailto:${esc(config.emailContato)}">${esc(config.emailContato)}</a>`
    : `a <a href="${esc(url('/contato/'))}">página de contato</a>`;
}

export const BOTAO_APAGAR = `<div class="apagar-dados" data-apagar-dados>
<button type="button" class="botao botao-perigo" data-apagar>Apagar meus dados deste aparelho</button>
<div class="confirmar" data-confirmar hidden><p>Isso apaga seu progresso, seus rascunhos de código, o nome do certificado e suas preferências de privacidade neste navegador. Não dá para desfazer.</p><button type="button" class="botao botao-perigo" data-apagar-sim>Sim, apagar tudo</button> <button type="button" class="botao botao-leve" data-apagar-nao>Cancelar</button></div>
<p class="status" role="status" data-apagar-status></p>
</div>`;
