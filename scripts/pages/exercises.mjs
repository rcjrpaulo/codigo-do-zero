// Extra exercises: list by topic and one page per exercise.
import { esc } from '../../src/js/core/escape.js';
import { published } from './common.mjs';

const LEVELS = { easy: 'Fácil', medium: 'Médio', hard: 'Difícil' };

/** Topic whose id is not the id of the course module that teaches it. */
const TOPIC_MODULE = { dicionarios: 'colecoes' };

/** Topics that have exercises, each one with its own from the easiest to the hardest. */
function groupByTopic(extras) {
  return extras.topics
    .map(a => ({
      ...a,
      items: extras.exercises
        .filter(d => d.meta.topic === a.id)
        .sort(
          (x, y) =>
            Object.keys(LEVELS).indexOf(x.meta.level) - Object.keys(LEVELS).indexOf(y.meta.level) ||
            x.meta.title.localeCompare(y.meta.title, 'pt-BR')
        ),
    }))
    .filter(a => a.items.length);
}

function listPage({ m, extras }) {
  const { url, abs } = m;
  const byTopic = groupByTopic(extras);
  return {
    path: '/exercicios-de-python-resolvidos/',
    title: 'Exercícios de Python resolvidos, por assunto',
    description: `${extras.exercises.length} exercícios de Python resolvidos e comentados, separados por assunto. Tente no editor da página, receba a correção na hora e veja a solução.`,
    breadcrumbs: [['/exercicios-de-python-resolvidos/', 'Exercícios resolvidos']],
    jsonld: [
      {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: 'Exercícios de Python resolvidos',
        numberOfItems: extras.exercises.length,
        itemListElement: byTopic
          .flatMap(a => a.items)
          .map((d, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name: d.meta.title,
            url: abs(`/exercicios-de-python-resolvidos/${d.slug}/`),
          })),
      },
    ],
    body: () => `<div data-exercises-page>
<header class="course-header">
<p class="eyebrow"># para praticar</p>
<h1>Exercícios de Python resolvidos</h1>
<p class="lead">${extras.exercises.length} exercícios extras, separados por assunto. Cada um tem enunciado, editor para você tentar, correção automática, dicas e solução comentada.</p>
<p>O melhor jeito de usar: tente resolver antes de abrir a solução. Se ainda não conhece o assunto, comece pelo <a href="${esc(url('/python/'))}">curso Python do Zero</a>.</p>
<nav class="topics-index" aria-label="Assuntos"><ul>${byTopic.map(a => `<li><a href="#${esc(a.id)}">${esc(a.title)} <span class="note">(${a.items.length})</span></a></li>`).join('')}</ul></nav>
</header>
${byTopic
  .map(
    a => `<section class="module" id="${esc(a.id)}" aria-labelledby="t-${esc(a.id)}">
<h2 id="t-${esc(a.id)}">${esc(a.title)}</h2>
<p>${esc(a.description)}</p>
<ul class="exercise-list">
${a.items.map(d => `<li class="lesson-item" data-extra="${esc(d.exercise.globalId)}"><a class="lesson-title" href="${esc(url(`/exercicios-de-python-resolvidos/${d.slug}/`))}">${esc(d.meta.title)}</a><span class="badge badge-${esc(d.meta.level)}">${LEVELS[d.meta.level]}</span><span class="lesson-state" data-state></span><span class="lesson-summary">${esc(d.meta.description)}</span></li>`).join('\n')}
</ul>
</section>`
  )
  .join('\n')}
</div>`,
  };
}

function exercisePage({ m, course, extras }, doc) {
  const { url, abs } = m;
  const topic = extras.topics.find(a => a.id === doc.meta.topic);
  const path = `/exercicios-de-python-resolvidos/${doc.slug}/`;
  const siblings = extras.exercises.filter(d => d.meta.topic === doc.meta.topic && d !== doc).slice(0, 6);
  const module = course.modules.find(mod => mod.id === (TOPIC_MODULE[topic.id] || topic.id));
  const moduleLesson = module?.lessons.find(published);
  return {
    path,
    title: `${doc.meta.title}: exercício de Python resolvido`,
    description: doc.meta.description,
    ogType: 'article',
    breadcrumbs: [
      ['/exercicios-de-python-resolvidos/', 'Exercícios resolvidos'],
      [path, doc.meta.title],
    ],
    jsonld: [
      {
        '@context': 'https://schema.org',
        '@type': 'LearningResource',
        name: `${doc.meta.title}: exercício de Python resolvido`,
        description: doc.meta.description,
        url: abs(path),
        inLanguage: 'pt-BR',
        learningResourceType: 'Exercício resolvido',
        educationalLevel: LEVELS[doc.meta.level],
        isAccessibleForFree: true,
        about: topic.title,
        author: m.organization,
        publisher: m.organization,
      },
    ],
    body: () => `<article class="lesson exercise-page">
<header class="lesson-header">
<p class="eyebrow"># exercício resolvido · ${esc(topic.title)}</p>
<h1>${esc(doc.meta.title)}</h1>
<ul class="lesson-meta"><li>nível: ${LEVELS[doc.meta.level]}</li><li>${doc.exercise.testCases.length} testes automáticos</li><li class="lesson-completed" data-extra-state hidden>resolvido</li></ul>
</header>
<h2 class="sr-only">Enunciado</h2>
${m.exerciseHtml(doc.exercise, { withoutTitle: true, solutionUnlocked: true })}
<section class="related" aria-labelledby="relacionados">
<h2 id="relacionados">Continue praticando</h2>
${moduleLesson ? `<p>Quer revisar a teoria? Este assunto é ensinado no módulo <a href="${esc(url(`/python/#modulo-${module.id}`))}">${esc(module.title)}</a> do curso Python do Zero.</p>` : `<p>Está começando agora? O <a href="${esc(url('/python/'))}">curso Python do Zero</a> ensina do zero, passo a passo.</p>`}
${siblings.length ? `<ul>${siblings.map(d => `<li><a href="${esc(url(`/exercicios-de-python-resolvidos/${d.slug}/`))}">${esc(d.meta.title)}</a> <span class="note">(${LEVELS[d.meta.level]})</span></li>`).join('')}</ul>` : ''}
<p><a href="${esc(url(`/exercicios-de-python-resolvidos/#${topic.id}`))}">Todos os exercícios de ${esc(topic.title.toLowerCase())}</a></p>
</section>
</article>`,
  };
}

export const exercisePages = ctx => [listPage(ctx), ...ctx.extras.exercises.map(doc => exercisePage(ctx, doc))];
