// Guias para iniciantes: lista e uma página por guia.
import { esc } from '../../src/js/nucleo/escape.js';

function paginaDaLista({ m, guias }) {
  const { url } = m;
  return {
    caminho: '/guias/',
    titulo: 'Guias para quem está começando a programar',
    descricao:
      'Guias diretos para iniciantes: como aprender a programar do zero, para que serve o Python, quanto tempo leva, como instalar e como buscar o primeiro emprego.',
    migalhas: [['/guias/', 'Guias']],
    corpo: () => `<header class="curso-topo">
<p class="sobretitulo"># antes de começar</p>
<h1>Guias para quem está começando</h1>
<p class="lide">Respostas diretas para as dúvidas mais comuns de quem quer aprender a programar, sem promessa milagrosa.</p>
</header>
<ul class="grade-cartoes">
${guias.map(d => `<li><h2><a href="${esc(url(`/guias/${d.slug}/`))}">${esc(d.meta.titulo)}</a></h2><p>${esc(d.meta.resumo)}</p></li>`).join('\n')}
</ul>
${m.afiliados()}`,
  };
}

function paginaDoGuia({ site, m, guias }, doc) {
  const { config } = site;
  const { url, abs } = m;
  const caminho = `/guias/${doc.slug}/`;
  let faqs = [];
  const [ano, mes, dia] = doc.meta.atualizado.split('-');
  return {
    caminho,
    titulo: doc.meta.titulo,
    descricao: doc.meta.descricao,
    tipoOg: 'article',
    lastmod: doc.meta.atualizado,
    migalhas: [
      ['/guias/', 'Guias'],
      [caminho, doc.meta.titulo],
    ],
    // Lido só depois do corpo: as perguntas frequentes saem de lá.
    get jsonld() {
      return [
        {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: doc.meta.titulo,
          description: doc.meta.descricao,
          url: abs(caminho),
          inLanguage: 'pt-BR',
          dateModified: doc.meta.atualizado,
          datePublished: doc.meta.atualizado,
          image: abs('/og.png'),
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
<p class="sobretitulo"># guia</p>
<h1>${esc(doc.meta.titulo)}</h1>
<p class="lide">${esc(doc.meta.resumo)}</p>
<p class="nota">Por Equipe ${esc(config.nome)} · atualizado em ${esc(`${dia}/${mes}/${ano}`)}</p>
</header>
${r.html}
<section class="relacionados" aria-labelledby="outros-guias">
<h2 id="outros-guias">Leia também</h2>
<ul>${guias
        .filter(d => d !== doc)
        .map(d => `<li><a href="${esc(url(`/guias/${d.slug}/`))}">${esc(d.meta.titulo)}</a></li>`)
        .join('')}</ul>
<p><a class="botao botao-principal" href="${esc(url('/python/'))}">Começar o curso Python do Zero</a></p>
</section>
${m.afiliados()}
</article>`;
    },
  };
}

export const paginasDeGuias = ctx =>
  ctx.guias.length ? [paginaDaLista(ctx), ...ctx.guias.map(doc => paginaDoGuia(ctx, doc))] : [];
