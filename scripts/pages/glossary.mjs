// Glossary: a single page, with the terms grouped by first letter.
import { esc } from '../../src/js/core/escape.js';

function glossaryPage({ m, glossary }) {
  const { url, abs } = m;
  const letters = [...new Set(glossary.map(t => t.term[0].normalize('NFD')[0].toUpperCase()))];
  return {
    path: '/glossario/',
    title: 'Glossário de programação para iniciantes',
    description: `Glossário de programação em português, com ${glossary.length} termos explicados de forma simples: variável, função, laço, string, lista, bug e muito mais.`,
    breadcrumbs: [['/glossario/', 'Glossário']],
    jsonld: [
      {
        '@context': 'https://schema.org',
        '@type': 'DefinedTermSet',
        name: 'Glossário de programação para iniciantes',
        url: abs('/glossario/'),
        inLanguage: 'pt-BR',
        hasDefinedTerm: glossary.map(t => ({
          '@type': 'DefinedTerm',
          name: t.term,
          description: t.definition.slice(0, 300),
          url: abs(`/glossario/#${t.slug}`),
        })),
      },
    ],
    body: () => `<header class="course-header">
<p class="eyebrow"># dicionário de quem programa</p>
<h1>Glossário de programação para iniciantes</h1>
<p class="lead">${glossary.length} palavras que aparecem o tempo todo em aulas, vídeos e mensagens de erro, explicadas em português simples.</p>
<nav class="letters-index" aria-label="Letras"><ul>${letters.map(l => `<li><a href="#letra-${esc(l.toLowerCase())}">${esc(l)}</a></li>`).join('')}</ul></nav>
</header>
<div class="glossary">
${letters
  .map(
    l => `<section aria-labelledby="letra-${esc(l.toLowerCase())}"><h2 id="letra-${esc(l.toLowerCase())}" class="letter">${esc(l)}</h2><dl>
${glossary
  .filter(t => t.term[0].normalize('NFD')[0].toUpperCase() === l)
  .map(
    t => `<div class="term" id="${esc(t.slug)}"><dt>${esc(t.term)}</dt><dd class="prose">${m.md(t.blocks)}</dd></div>`
  )
  .join('\n')}
</dl></section>`
  )
  .join('\n')}
</div>
<p>Quer ver essas ideias funcionando? Comece o <a href="${esc(url('/python/'))}">curso Python do Zero</a>.</p>`,
  };
}

export const glossaryPages = ctx => (ctx.glossary.length ? [glossaryPage(ctx)] : []);
