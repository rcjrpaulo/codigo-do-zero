// Common Python errors: list and one page per error.
import { esc } from '../../src/js/core/escape.js';

function listPage({ m, errors }) {
  const { url, abs } = m;
  return {
    path: '/erros-do-python/',
    title: 'Erros comuns do Python e como resolver',
    description:
      'Os erros mais comuns do Python explicados em português: SyntaxError, NameError, TypeError, IndentationError e outros, com exemplo e solução.',
    breadcrumbs: [['/erros-do-python/', 'Erros comuns do Python']],
    jsonld: [
      {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: 'Erros comuns do Python',
        itemListElement: errors.map((d, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: d.meta.error,
          url: abs(`/erros-do-python/${d.slug}/`),
        })),
      },
    ],
    body: () => `<header class="course-header">
<p class="eyebrow"># sem pânico</p>
<h1>Erros comuns do Python e como resolver</h1>
<p class="lead">Mensagem de erro não é bronca: é uma pista. Escolha o erro que apareceu para você e veja o que ele significa, um exemplo que causa o erro e como consertar.</p>
<p>Novo por aqui? A aula <a href="${esc(url('/python/erros-sao-normais/'))}">Erros são normais</a> ensina a ler qualquer mensagem do Python.</p>
</header>
<ul class="card-grid errors-grid">
${errors.map(d => `<li><h2><a href="${esc(url(`/erros-do-python/${d.slug}/`))}"><code>${esc(d.meta.error)}</code></a></h2><p>${esc(d.meta.summary)}</p></li>`).join('\n')}
</ul>`,
  };
}

function errorPage({ m, errors }, doc) {
  const { url, abs } = m;
  const path = `/erros-do-python/${doc.slug}/`;
  let faqs = [];
  const others = errors.filter(d => d !== doc);
  return {
    path,
    title: doc.meta.title,
    description: doc.meta.description,
    ogType: 'article',
    breadcrumbs: [
      ['/erros-do-python/', 'Erros comuns do Python'],
      [path, doc.meta.error],
    ],
    // Only read after the body: the frequently asked questions come from there.
    get jsonld() {
      return [
        {
          '@context': 'https://schema.org',
          '@type': 'TechArticle',
          headline: doc.meta.title,
          description: doc.meta.description,
          url: abs(path),
          inLanguage: 'pt-BR',
          proficiencyLevel: 'Beginner',
          author: m.organization,
          publisher: m.organization,
        },
        ...(faqs.length ? [m.faqJsonLd(faqs)] : []),
      ];
    },
    body: () => {
      const r = m.documentBody(doc);
      faqs = r.faqs;
      return `<article class="lesson">
<header class="lesson-header">
<p class="eyebrow"># erros comuns do Python</p>
<h1>${esc(doc.meta.title)}</h1>
<p class="lead">${esc(doc.meta.summary)}</p>
</header>
${r.html}
<section class="related" aria-labelledby="outros-erros">
<h2 id="outros-erros">Outros erros comuns</h2>
<ul class="compact-list">${others.map(d => `<li><a href="${esc(url(`/erros-do-python/${d.slug}/`))}"><code>${esc(d.meta.error)}</code></a></li>`).join('')}</ul>
<p>Para aprender a ler qualquer mensagem de erro, veja a aula <a href="${esc(url('/python/erros-sao-normais/'))}">Erros são normais</a>. Para testar um código, use o <a href="${esc(url('/interpretador-python-online/'))}">interpretador Python online</a>.</p>
</section>
</article>`;
    },
  };
}

export const errorPages = ctx =>
  ctx.errors.length ? [listPage(ctx), ...ctx.errors.map(doc => errorPage(ctx, doc))] : [];
