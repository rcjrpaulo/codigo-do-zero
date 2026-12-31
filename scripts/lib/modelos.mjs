// Modelos de HTML do site. Tudo o que é variável passa por esc().
import { esc } from '../../src/js/nucleo/escape.js';
import { criarBlocos } from './modelos/blocos.mjs';
import { criarCodigo } from './modelos/codigo.mjs';
import { criarExercicio } from './modelos/exercicio.mjs';
import { criarMoldura } from './modelos/moldura.mjs';

export { chaveDoExemplo } from './modelos/codigo.mjs';

export function criarModelos(site) {
  const { config, versao } = site;
  const url = caminho => `${config.basePath}${caminho}`;
  const abs = caminho => `${config.baseUrl}${caminho}`;
  const ativo = caminho => `${config.basePath}/assets/v-${versao}/${caminho}`;

  const codigo = criarCodigo(site, url);
  const { md, mdInline } = codigo;
  const blocos = criarBlocos(config, mdInline);
  const { quizHtml, faqHtml } = blocos;
  const exercicioHtml = criarExercicio(site, md);
  const layout = criarMoldura(site, { url, abs, ativo }, blocos.anuncio);
  const organizacao = { '@type': 'Organization', name: config.nome, url: abs('/') };

  /** Renderiza os blocos de primeiro nível de um documento (md, exercicio, quiz, faq). */
  function corpoDoDocumento(doc, op = {}) {
    let html = '';
    let n = 0;
    const faqs = [];
    let abriuExercicios = false;
    for (const b of doc.blocos) {
      if (b.tipo === 'md') html += `<div class="prosa">${md(b.blocos)}</div>\n`;
      else if (b.tipo === 'exercicio') {
        if (!abriuExercicios && op.tituloExercicios) {
          html += `<h2 id="exercicios" class="titulo-secao">${esc(op.tituloExercicios)}</h2>\n<p class="exercicios-intro">Escreva o código, toque em <strong>Verificar</strong> e veja o resultado na hora. Travou? Abra uma dica.</p>\n`;
          abriuExercicios = true;
        }
        n += 1;
        html += exercicioHtml(b, { numero: n, ...op.exercicio });
      } else if (b.tipo === 'quiz') html += quizHtml(b, doc.slug);
      else if (b.tipo === 'faq') {
        html += faqHtml(b.itens);
        faqs.push(...b.itens);
      }
    }
    return { html, faqs };
  }

  return { url, abs, ativo, ...codigo, ...blocos, exercicioHtml, corpoDoDocumento, layout, organizacao };
}
