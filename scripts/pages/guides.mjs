// Guides for beginners: list and one page per guide.
import { esc } from '../../src/js/core/escape.js';

function listPage({ m, guides }) {
  const { url } = m;
  return {
    path: '/guias/',
    title: 'Guias para quem está começando a programar',
    description:
      'Guias diretos para iniciantes: como aprender a programar do zero, para que serve o Python, quanto tempo leva, como instalar e como buscar o primeiro emprego.',
    breadcrumbs: [['/guias/', 'Guias']],
    body: () => `<header class="course-header">
<p class="eyebrow"># antes de começar</p>
<h1>Guias para quem está começando</h1>
<p class="lead">Respostas diretas para as dúvidas mais comuns de quem quer aprender a programar, sem promessa milagrosa.</p>
</header>
<ul class="card-grid">
${guides.map(d => `<li><h2><a href="${esc(url(`/guias/${d.slug}/`))}">${esc(d.meta.title)}</a></h2><p>${esc(d.meta.summary)}</p></li>`).join('\n')}
</ul>
${m.affiliates()}`,
  };
}

function guidePage({ site, m, guides }, doc) {
  const { config } = site;
  const { url, abs } = m;
  const path = `/guias/${doc.slug}/`;
  let faqs = [];
  const [year, month, day] = doc.meta.updated.split('-');
  return {
    path,
    title: doc.meta.title,
    description: doc.meta.description,
    ogType: 'article',
    lastmod: doc.meta.updated,
    breadcrumbs: [
      ['/guias/', 'Guias'],
      [path, doc.meta.title],
    ],
    // Only read after the body: the frequently asked questions come from there.
    get jsonld() {
      return [
        {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: doc.meta.title,
          description: doc.meta.description,
          url: abs(path),
          inLanguage: 'pt-BR',
          dateModified: doc.meta.updated,
          datePublished: doc.meta.updated,
          image: abs('/og.png'),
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
<p class="eyebrow"># guia</p>
<h1>${esc(doc.meta.title)}</h1>
<p class="lead">${esc(doc.meta.summary)}</p>
<p class="note">Por Equipe ${esc(config.name)} · atualizado em ${esc(`${day}/${month}/${year}`)}</p>
</header>
${r.html}
<section class="related" aria-labelledby="outros-guias">
<h2 id="outros-guias">Leia também</h2>
<ul>${guides
        .filter(d => d !== doc)
        .map(d => `<li><a href="${esc(url(`/guias/${d.slug}/`))}">${esc(d.meta.title)}</a></li>`)
        .join('')}</ul>
<p><a class="button button-primary" href="${esc(url('/python/'))}">Começar o curso Python do Zero</a></p>
</section>
${m.affiliates()}
</article>`;
    },
  };
}

export const guidePages = ctx =>
  ctx.guides.length ? [listPage(ctx), ...ctx.guides.map(doc => guidePage(ctx, doc))] : [];
