// Erros comuns do Python: lista e uma página por erro.
import { esc } from '../../src/js/nucleo/escape.js';

function paginaDaLista({ m, erros }) {
  const { url, abs } = m;
  return {
    caminho: '/erros-do-python/',
    titulo: 'Erros comuns do Python e como resolver',
    descricao:
      'Os erros mais comuns do Python explicados em português: SyntaxError, NameError, TypeError, IndentationError e outros, com exemplo e solução.',
    migalhas: [['/erros-do-python/', 'Erros comuns do Python']],
    jsonld: [
      {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: 'Erros comuns do Python',
        itemListElement: erros.map((d, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: d.meta.erro,
          url: abs(`/erros-do-python/${d.slug}/`),
        })),
      },
    ],
    corpo: () => `<header class="curso-topo">
<p class="sobretitulo"># sem pânico</p>
<h1>Erros comuns do Python e como resolver</h1>
<p class="lide">Mensagem de erro não é bronca: é uma pista. Escolha o erro que apareceu para você e veja o que ele significa, um exemplo que causa o erro e como consertar.</p>
<p>Novo por aqui? A aula <a href="${esc(url('/python/erros-sao-normais/'))}">Erros são normais</a> ensina a ler qualquer mensagem do Python.</p>
</header>
<ul class="grade-cartoes grade-erros">
${erros.map(d => `<li><h2><a href="${esc(url(`/erros-do-python/${d.slug}/`))}"><code>${esc(d.meta.erro)}</code></a></h2><p>${esc(d.meta.resumo)}</p></li>`).join('\n')}
</ul>`,
  };
}

function paginaDoErro({ m, erros }, doc) {
  const { url, abs } = m;
  const caminho = `/erros-do-python/${doc.slug}/`;
  let faqs = [];
  const outros = erros.filter(d => d !== doc);
  return {
    caminho,
    titulo: doc.meta.titulo,
    descricao: doc.meta.descricao,
    tipoOg: 'article',
    migalhas: [
      ['/erros-do-python/', 'Erros comuns do Python'],
      [caminho, doc.meta.erro],
    ],
    // Lido só depois do corpo: as perguntas frequentes saem de lá.
    get jsonld() {
      return [
        {
          '@context': 'https://schema.org',
          '@type': 'TechArticle',
          headline: doc.meta.titulo,
          description: doc.meta.descricao,
          url: abs(caminho),
          inLanguage: 'pt-BR',
          proficiencyLevel: 'Beginner',
          author: m.organizacao,
          publisher: m.organizacao,
        },
        ...(faqs.length ? [m.faqJsonLd(faqs)] : []),
      ];
    },
    corpo: () => {
      const r = m.corpoDoDocumento(doc);
      faqs = r.faqs;
      return `<article class="aula">
<header class="aula-topo">
<p class="sobretitulo"># erros comuns do Python</p>
<h1>${esc(doc.meta.titulo)}</h1>
<p class="lide">${esc(doc.meta.resumo)}</p>
</header>
${r.html}
<section class="relacionados" aria-labelledby="outros-erros">
<h2 id="outros-erros">Outros erros comuns</h2>
<ul class="lista-compacta">${outros.map(d => `<li><a href="${esc(url(`/erros-do-python/${d.slug}/`))}"><code>${esc(d.meta.erro)}</code></a></li>`).join('')}</ul>
<p>Para aprender a ler qualquer mensagem de erro, veja a aula <a href="${esc(url('/python/erros-sao-normais/'))}">Erros são normais</a>. Para testar um código, use o <a href="${esc(url('/interpretador-python-online/'))}">interpretador Python online</a>.</p>
</section>
</article>`;
    },
  };
}

export const paginasDeErros = ctx =>
  ctx.erros.length ? [paginaDaLista(ctx), ...ctx.erros.map(doc => paginaDoErro(ctx, doc))] : [];
