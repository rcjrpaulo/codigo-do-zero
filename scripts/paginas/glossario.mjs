// Glossário: uma página só, com os termos agrupados pela primeira letra.
import { esc } from '../../src/js/nucleo/escape.js';

function paginaDoGlossario({ m, glossario }) {
  const { url, abs } = m;
  const letras = [...new Set(glossario.map(t => t.termo[0].normalize('NFD')[0].toUpperCase()))];
  return {
    caminho: '/glossario/',
    titulo: 'Glossário de programação para iniciantes',
    descricao: `Glossário de programação em português, com ${glossario.length} termos explicados de forma simples: variável, função, laço, string, lista, bug e muito mais.`,
    migalhas: [['/glossario/', 'Glossário']],
    jsonld: [
      {
        '@context': 'https://schema.org',
        '@type': 'DefinedTermSet',
        name: 'Glossário de programação para iniciantes',
        url: abs('/glossario/'),
        inLanguage: 'pt-BR',
        hasDefinedTerm: glossario.map(t => ({
          '@type': 'DefinedTerm',
          name: t.termo,
          description: t.definicao.slice(0, 300),
          url: abs(`/glossario/#${t.slug}`),
        })),
      },
    ],
    corpo: () => `<header class="curso-topo">
<p class="sobretitulo"># dicionário de quem programa</p>
<h1>Glossário de programação para iniciantes</h1>
<p class="lide">${glossario.length} palavras que aparecem o tempo todo em aulas, vídeos e mensagens de erro, explicadas em português simples.</p>
<nav class="indice-letras" aria-label="Letras"><ul>${letras.map(l => `<li><a href="#letra-${esc(l.toLowerCase())}">${esc(l)}</a></li>`).join('')}</ul></nav>
</header>
<div class="glossario">
${letras
  .map(
    l => `<section aria-labelledby="letra-${esc(l.toLowerCase())}"><h2 id="letra-${esc(l.toLowerCase())}" class="letra">${esc(l)}</h2><dl>
${glossario
  .filter(t => t.termo[0].normalize('NFD')[0].toUpperCase() === l)
  .map(
    t => `<div class="termo" id="${esc(t.slug)}"><dt>${esc(t.termo)}</dt><dd class="prosa">${m.md(t.blocos)}</dd></div>`
  )
  .join('\n')}
</dl></section>`
  )
  .join('\n')}
</div>
<p>Quer ver essas ideias funcionando? Comece o <a href="${esc(url('/python/'))}">curso Python do Zero</a>.</p>`,
  };
}

export const paginasDoGlossario = ctx => (ctx.glossario.length ? [paginaDoGlossario(ctx)] : []);
