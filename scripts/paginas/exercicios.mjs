// Exercícios extras: lista por assunto e uma página por exercício.
import { esc } from '../../src/js/nucleo/escape.js';
import { publicada } from './comum.mjs';

const NIVEIS = { facil: 'Fácil', medio: 'Médio', dificil: 'Difícil' };

/** Assunto cujo nome não é o do módulo do curso que o ensina. */
const MODULO_DO_ASSUNTO = { dicionarios: 'colecoes' };

/** Assuntos que têm exercício, cada um com os seus do mais fácil para o mais difícil. */
function agruparPorAssunto(extras) {
  return extras.assuntos
    .map(a => ({
      ...a,
      itens: extras.exercicios
        .filter(d => d.meta.assunto === a.id)
        .sort(
          (x, y) =>
            Object.keys(NIVEIS).indexOf(x.meta.nivel) - Object.keys(NIVEIS).indexOf(y.meta.nivel) ||
            x.meta.titulo.localeCompare(y.meta.titulo, 'pt-BR')
        ),
    }))
    .filter(a => a.itens.length);
}

function paginaDaLista({ m, extras }) {
  const { url, abs } = m;
  const porAssunto = agruparPorAssunto(extras);
  return {
    caminho: '/exercicios-de-python-resolvidos/',
    titulo: 'Exercícios de Python resolvidos, por assunto',
    descricao: `${extras.exercicios.length} exercícios de Python resolvidos e comentados, separados por assunto. Tente no editor da página, receba a correção na hora e veja a solução.`,
    migalhas: [['/exercicios-de-python-resolvidos/', 'Exercícios resolvidos']],
    jsonld: [
      {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: 'Exercícios de Python resolvidos',
        numberOfItems: extras.exercicios.length,
        itemListElement: porAssunto
          .flatMap(a => a.itens)
          .map((d, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name: d.meta.titulo,
            url: abs(`/exercicios-de-python-resolvidos/${d.slug}/`),
          })),
      },
    ],
    corpo: () => `<div data-pagina-exercicios>
<header class="curso-topo">
<p class="sobretitulo"># para praticar</p>
<h1>Exercícios de Python resolvidos</h1>
<p class="lide">${extras.exercicios.length} exercícios extras, separados por assunto. Cada um tem enunciado, editor para você tentar, correção automática, dicas e solução comentada.</p>
<p>O melhor jeito de usar: tente resolver antes de abrir a solução. Se ainda não conhece o assunto, comece pelo <a href="${esc(url('/python/'))}">curso Python do Zero</a>.</p>
<nav class="indice-assuntos" aria-label="Assuntos"><ul>${porAssunto.map(a => `<li><a href="#${esc(a.id)}">${esc(a.titulo)} <span class="nota">(${a.itens.length})</span></a></li>`).join('')}</ul></nav>
</header>
${porAssunto
  .map(
    a => `<section class="modulo" id="${esc(a.id)}" aria-labelledby="t-${esc(a.id)}">
<h2 id="t-${esc(a.id)}">${esc(a.titulo)}</h2>
<p>${esc(a.descricao)}</p>
<ul class="lista-exercicios">
${a.itens.map(d => `<li class="aula-item" data-extra="${esc(d.exercicio.idGlobal)}"><a class="aula-titulo" href="${esc(url(`/exercicios-de-python-resolvidos/${d.slug}/`))}">${esc(d.meta.titulo)}</a><span class="selo selo-${esc(d.meta.nivel)}">${NIVEIS[d.meta.nivel]}</span><span class="aula-estado" data-estado></span><span class="aula-resumo">${esc(d.meta.descricao)}</span></li>`).join('\n')}
</ul>
</section>`
  )
  .join('\n')}
</div>`,
  };
}

function paginaDoExercicio({ m, curso, extras }, doc) {
  const { url, abs } = m;
  const assunto = extras.assuntos.find(a => a.id === doc.meta.assunto);
  const caminho = `/exercicios-de-python-resolvidos/${doc.slug}/`;
  const irmaos = extras.exercicios.filter(d => d.meta.assunto === doc.meta.assunto && d !== doc).slice(0, 6);
  const modulo = curso.modulos.find(mod => mod.id === (MODULO_DO_ASSUNTO[assunto.id] || assunto.id));
  const aulaDoModulo = modulo?.aulas.find(publicada);
  return {
    caminho,
    titulo: `${doc.meta.titulo}: exercício de Python resolvido`,
    descricao: doc.meta.descricao,
    tipoOg: 'article',
    migalhas: [
      ['/exercicios-de-python-resolvidos/', 'Exercícios resolvidos'],
      [caminho, doc.meta.titulo],
    ],
    jsonld: [
      {
        '@context': 'https://schema.org',
        '@type': 'LearningResource',
        name: `${doc.meta.titulo}: exercício de Python resolvido`,
        description: doc.meta.descricao,
        url: abs(caminho),
        inLanguage: 'pt-BR',
        learningResourceType: 'Exercício resolvido',
        educationalLevel: NIVEIS[doc.meta.nivel],
        isAccessibleForFree: true,
        about: assunto.titulo,
        author: m.organizacao,
        publisher: m.organizacao,
      },
    ],
    corpo: () => `<article class="aula pagina-exercicio">
<header class="aula-topo">
<p class="sobretitulo"># exercício resolvido · ${esc(assunto.titulo)}</p>
<h1>${esc(doc.meta.titulo)}</h1>
<ul class="aula-meta"><li>nível: ${NIVEIS[doc.meta.nivel]}</li><li>${doc.exercicio.testes.length} testes automáticos</li><li class="aula-concluida" data-extra-estado hidden>resolvido</li></ul>
</header>
<h2 class="so-leitor">Enunciado</h2>
${m.exercicioHtml(doc.exercicio, { semTitulo: true, solucaoLivre: true })}
<section class="relacionados" aria-labelledby="relacionados">
<h2 id="relacionados">Continue praticando</h2>
${aulaDoModulo ? `<p>Quer revisar a teoria? Este assunto é ensinado no módulo <a href="${esc(url(`/python/#modulo-${modulo.id}`))}">${esc(modulo.titulo)}</a> do curso Python do Zero.</p>` : `<p>Está começando agora? O <a href="${esc(url('/python/'))}">curso Python do Zero</a> ensina do zero, passo a passo.</p>`}
${irmaos.length ? `<ul>${irmaos.map(d => `<li><a href="${esc(url(`/exercicios-de-python-resolvidos/${d.slug}/`))}">${esc(d.meta.titulo)}</a> <span class="nota">(${NIVEIS[d.meta.nivel]})</span></li>`).join('')}</ul>` : ''}
<p><a href="${esc(url(`/exercicios-de-python-resolvidos/#${assunto.id}`))}">Todos os exercícios de ${esc(assunto.titulo.toLowerCase())}</a></p>
</section>
</article>`,
  };
}

export const paginasDeExercicios = ctx => [
  paginaDaLista(ctx),
  ...ctx.extras.exercicios.map(doc => paginaDoExercicio(ctx, doc)),
];
