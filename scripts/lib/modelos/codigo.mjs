// Blocos de código: realce, exemplo executável e a saída real gerada no build.
import { esc } from '../../../src/js/nucleo/escape.js';
import { realcarPython } from '../../../src/js/nucleo/realce.js';
import { explicarErro } from '../../../src/js/nucleo/erros-python.js';
import { lerInfoPython } from '../conteudo/exemplos.mjs';
import { inline, markdownDeBlocos } from '../markdown.mjs';

export const chaveDoExemplo = (codigo, entradas) => `${codigo}\u0000${(entradas || []).join('\n')}`;

const CLASSES_DE_EVENTO = { entrada: 'digitado', aviso: 'aviso-saida' };

function eventoHtml([tipo, texto]) {
  const classe = CLASSES_DE_EVENTO[tipo];
  return classe ? `<span class="${classe}">${esc(texto)}</span>` : esc(texto);
}

export function criarCodigo(site, url) {
  const base = site.config.basePath;

  function erroHtml(erro) {
    const e = explicarErro(erro);
    const linha = e.linha ? ` <span class="erro-linha">linha ${e.linha}</span>` : '';
    const dicas = e.dicas.length ? `<ul>${e.dicas.map(d => `<li>${esc(d)}</li>`).join('')}</ul>` : '';
    const pagina =
      e.pagina && site.errosPublicados.has(e.pagina)
        ? `<p><a href="${esc(url(`/erros-do-python/${e.pagina}/`))}">Entenda o ${esc(e.tipo)}</a></p>`
        : '';
    return `<pre class="saida saida-erro">${esc(erro.texto)}</pre><div class="erro-explicado"><p class="erro-titulo">${esc(e.titulo)}${linha}</p><p>${esc(e.explicacao)}</p>${dicas}${pagina}</div>`;
  }

  function saidaEstatica(r) {
    if (!r) return '';
    const corpo = (r.eventos || []).map(eventoHtml).join('');
    const html =
      (corpo ? `<pre class="saida">${corpo}</pre>` : '') + (r.erro ? erroHtml(r.erro) : '') ||
      '<p class="saida-vazia">(este programa não mostra nada na tela)</p>';
    return `<div class="lab-saida" data-estatica><p class="rotulo-saida">Saída</p>${html}</div>`;
  }

  function codigoHtml(info, texto) {
    const op = lerInfoPython(info);
    if (!op) {
      if (info.trim() === 'saida')
        return `<figure class="quadro-saida"><figcaption>Saída esperada</figcaption><pre class="saida">${esc(texto)}</pre></figure>\n`;
      return `<pre class="codigo codigo-puro"><code>${esc(texto)}</code></pre>\n`;
    }
    const pre = `<pre class="codigo" tabindex="0"><code class="py">${realcarPython(texto)}</code></pre>`;
    if (op.estatico) return `${pre}\n`;
    site.usouPython = true;
    const r = site.saidas.get(chaveDoExemplo(texto, op.entradas));
    const attrs = [
      'class="lab"',
      'data-lab="exemplo"',
      op.entradas.length ? `data-entradas="${esc(op.entradas.join('\n'))}"` : '',
    ]
      .filter(Boolean)
      .join(' ');
    return `<div ${attrs}>${pre}${saidaEstatica(r)}</div>\n`;
  }

  function md(blocos, extra = {}) {
    return markdownDeBlocos(blocos, { base, codigo: codigoHtml, ...extra });
  }
  const mdInline = texto => inline(texto, { base });

  return { saidaEstatica, codigoHtml, md, mdInline };
}
