// The course: a map with every module and one page per published lesson.
import { esc } from '../../src/js/core/escape.js';
import { published } from './common.mjs';

function courseMapPage({ m, course, publishedLessons, lessonsInOrder, numbers }) {
  const { url, abs } = m;
  const totalLessonExercises = numbers.lessonExercises;
  const courseHours = Math.max(1, Math.floor(publishedLessons.reduce((n, a) => n + a.meta.minutes, 0) / 60));
  return {
    path: '/python/',
    title: 'Python do Zero: curso de Python grátis para iniciantes',
    description:
      `Curso de Python grátis em português, do zero. ${publishedLessons.length} aulas com ${totalLessonExercises} exercícios corrigidos na hora, direto no navegador. Sem cadastro e com certificado.`.slice(
        0,
        170
      ),
    breadcrumbs: [['/python/', 'Python do Zero']],
    jsonld: [
      {
        '@context': 'https://schema.org',
        '@type': 'Course',
        name: course.title,
        description: course.description,
        url: abs('/python/'),
        inLanguage: 'pt-BR',
        provider: m.organization,
        isAccessibleForFree: true,
        educationalLevel: 'Iniciante',
        teaches: 'Lógica de programação e fundamentos da linguagem Python',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'BRL', category: 'Free' },
        hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'Online', courseWorkload: `PT${courseHours}H` },
        syllabusSections: course.modules
          .filter(mod => mod.lessons.some(published))
          .map(mod => ({ '@type': 'Syllabus', name: mod.title, description: mod.description })),
      },
    ],
    body: () => `<div data-map-page>
<header class="course-header">
<p class="eyebrow"># curso gratuito</p>
<h1>Python do Zero</h1>
<p class="lead">${esc(course.description)}</p>
<ul class="lesson-meta"><li>${publishedLessons.length} aulas publicadas</li><li>${totalLessonExercises} exercícios</li><li>cerca de ${courseHours} horas</li><li>grátis, sem cadastro</li></ul>
<div class="map-panel">
<label class="bar-label" for="map-bar">Seu progresso <span data-map="percent"></span></label>
<progress id="map-bar" class="bar" max="100" value="0" data-map="bar">0%</progress>
<p class="status" data-map="sentence">Seu progresso fica guardado neste aparelho, sem cadastro.</p>
<p class="button-row"><a class="button button-primary" href="${esc(url(`/python/${publishedLessons[0].slug}/`))}" data-map="continue">Começar pela primeira aula</a> <a class="button button-light" href="${esc(url('/progresso/'))}">Meu progresso</a></p>
</div>
</header>
${course.modules
  .map((mod, im) => {
    const hasPublished = mod.lessons.some(published);
    return `<section class="module${hasPublished ? '' : ' module-coming-soon'}" id="modulo-${esc(mod.id)}" aria-labelledby="titulo-${esc(mod.id)}">
<p class="module-num">módulo[${im + 1}]</p>
<h2 id="titulo-${esc(mod.id)}">${esc(mod.title)}</h2>
<p>${esc(mod.description)}</p>
<ol class="lesson-list">
${mod.lessons
  .map(a => {
    const n = lessonsInOrder.indexOf(a) + 1;
    if (!published(a))
      return `<li class="lesson-item coming-soon"><span class="lesson-n" aria-hidden="true">${String(n).padStart(2, '0')}</span><span class="lesson-title">${esc(a.meta.title)}</span><span class="lesson-info">em breve</span></li>`;
    return `<li class="lesson-item" data-lesson="${esc(a.slug)}"><span class="lesson-n" aria-hidden="true">${String(n).padStart(2, '0')}</span><a class="lesson-title" href="${esc(url(`/python/${a.slug}/`))}">${esc(a.meta.title)}</a><span class="lesson-info">${a.meta.minutes} min · ${a.exercises.length} exercícios</span><span class="lesson-state" data-state></span></li>`;
  })
  .join('\n')}
</ol>
</section>`;
  })
  .join('\n')}
<section class="band" aria-labelledby="depois">
<h2 id="depois">Ao terminar</h2>
<p>Quando você concluir todas as aulas publicadas, poderá gerar o <a href="${esc(url('/certificado/'))}">certificado de conclusão</a> (curso livre, sem vínculo com o MEC). Para treinar mais, veja os <a href="${esc(url('/exercicios-de-python-resolvidos/'))}">exercícios de Python resolvidos</a>.</p>
</section>
</div>`,
  };
}

function lessonPage({ m, course, publishedLessons, lessonsInOrder }, lesson) {
  const { url, abs } = m;
  const i = publishedLessons.indexOf(lesson);
  const n = lessonsInOrder.indexOf(lesson) + 1;
  const im = course.modules.findIndex(mod => mod.id === lesson.module.id) + 1;
  const previous = publishedLessons[i - 1];
  const next = publishedLessons[i + 1];
  const path = `/python/${lesson.slug}/`;
  return {
    path,
    title: lesson.meta.title,
    fullTitle: `${lesson.meta.title} | Python do Zero`,
    description: lesson.meta.description,
    ogType: 'article',
    breadcrumbs: [
      ['/python/', 'Python do Zero'],
      [path, lesson.meta.title],
    ],
    jsonld: [
      {
        '@context': 'https://schema.org',
        '@type': 'LearningResource',
        name: lesson.meta.title,
        description: lesson.meta.description,
        url: abs(path),
        inLanguage: 'pt-BR',
        learningResourceType: 'Aula com exercícios',
        educationalLevel: 'Iniciante',
        isAccessibleForFree: true,
        timeRequired: `PT${lesson.meta.minutes}M`,
        teaches: lesson.meta.objectives,
        isPartOf: { '@type': 'Course', name: course.title, url: abs('/python/') },
        position: n,
        author: m.organization,
        publisher: m.organization,
      },
    ],
    body: () => {
      const { html } = m.documentBody(lesson, { exercisesTitle: 'Exercícios' });
      return `<article class="lesson" data-lesson="${esc(lesson.slug)}">
<header class="lesson-header">
<p class="eyebrow">módulo[${im}] ${esc(lesson.module.title)} · aula ${n}</p>
<h1>${esc(lesson.meta.title)}</h1>
<p class="lead">${esc(lesson.meta.description)}</p>
<ul class="lesson-meta"><li>cerca de ${lesson.meta.minutes} min</li><li>${lesson.exercises.length} exercícios</li><li>${lesson.quiz.questions.length} perguntas de quiz</li><li class="lesson-completed" data-lesson-state hidden>aula concluída</li></ul>
<div class="objectives"><h2 id="objetivos">Nesta aula você vai</h2><ul>${lesson.meta.objectives.map(o => `<li>${esc(o)}</li>`).join('')}</ul></div>
</header>
${html}
<section class="lesson-end" data-lesson-end>
<p class="status" data-lesson-sentence>Resolva os exercícios desta aula para marcar como concluída.</p>
<nav class="lesson-nav" aria-label="Aulas">
${previous ? `<a class="lesson-nav-item" rel="prev" href="${esc(url(`/python/${previous.slug}/`))}"><span class="note">Aula anterior</span><span>${esc(previous.meta.title)}</span></a>` : '<span></span>'}
${next ? `<a class="lesson-nav-item next" rel="next" href="${esc(url(`/python/${next.slug}/`))}"><span class="note">Próxima aula</span><span>${esc(next.meta.title)}</span></a>` : `<a class="lesson-nav-item next" href="${esc(url('/python/'))}"><span class="note">Você chegou à última aula publicada</span><span>Ver o mapa do curso</span></a>`}
</nav>
</section>
</article>`;
    },
  };
}

export const coursePages = ctx => [courseMapPage(ctx), ...ctx.publishedLessons.map(lesson => lessonPage(ctx, lesson))];
