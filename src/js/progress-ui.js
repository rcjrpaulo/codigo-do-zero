// Progress in the interface: course map, "continue where I left off", state of lessons and exercises.
import { courseSummary, calculateStreak, recordVisit } from './core/progress.js';
import { readProgress, saveProgress } from './storage.js';
import { loadCourseMap } from './course-map.js';

const BASE = document.documentElement.dataset.base || '';
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

/** Writes to the element, if it exists on the page, and returns it. */
function setTextIn(root, selector, text) {
  const node = root.querySelector(selector);
  if (node) node.textContent = text;
  return node;
}

function lessonTitle(courseMap, slug) {
  return courseMap.modules.flatMap(mod => mod.lessons).find(a => a.slug === slug).title;
}

function streakSentence(seq) {
  if (seq.current >= 2)
    return ` Sequência: ${seq.current} dias seguidos${seq.studiedToday ? '' : ' (estude hoje para não perder)'}.`;
  if (seq.current === 1 && seq.studiedToday) return ' Você já estudou hoje.';
  return '';
}

function paintLessonOnMap(li, lesson) {
  li.classList.toggle('completed', lesson.completed);
  li.classList.toggle('started', !lesson.completed && lesson.solved > 0);
  const partial = lesson.solved > 0 ? `${lesson.solved} de ${lesson.total}` : '';
  setTextIn(li, '[data-state]', lesson.completed ? 'concluída' : partial);
}

const mapSentence = (r, seq) =>
  `${plural(r.completedLessons, 'aula concluída', 'aulas concluídas')} de ${r.publishedLessons} e ${plural(r.solvedExercises, 'exercício resolvido', 'exercícios resolvidos')} de ${r.totalExercises}.${streakSentence(seq)}`;

/** The main button becomes "continue" or "get my certificate". Without progress, it stays as it came from the build. */
function updateContinueLink(link, summary) {
  if (summary.complete) {
    link.textContent = 'Gerar meu certificado';
    link.href = `${BASE}/certificado/`;
  } else if (summary.solvedExercises > 0 && summary.resume) {
    link.textContent = 'Continuar de onde parei';
    link.href = `${BASE}/python/${summary.resume}/`;
  }
}

function paintCourseMap(courseMap, summary, seq) {
  const root = document.querySelector('[data-map-page]');
  if (!root) return;
  for (const lesson of summary.modules.flatMap(mod => mod.lessons)) {
    const li = root.querySelector(`[data-lesson="${CSS.escape(lesson.slug)}"]`);
    if (li) paintLessonOnMap(li, lesson);
  }
  const started = summary.solvedExercises > 0;
  const bar = setTextIn(root, '[data-map="bar"]', `${summary.percent}%`);
  if (bar) bar.value = summary.percent;
  setTextIn(root, '[data-map="percent"]', started ? `${summary.percent}%` : '');
  setTextIn(
    root,
    '[data-map="sentence"]',
    started ? mapSentence(summary, seq) : 'Seu progresso fica guardado neste aparelho, sem cadastro.'
  );
  const resume = root.querySelector('[data-map="continue"]');
  if (resume) updateContinueLink(resume, summary);
}

function paintHome(courseMap, summary, seq) {
  const link = document.querySelector('[data-continue-href]');
  if (!link || summary.solvedExercises === 0) return;
  const notice = document.querySelector('[data-continue-notice]');
  updateContinueLink(link, summary);
  if (notice) {
    notice.hidden = false;
    notice.textContent = `${summary.complete ? 'Você concluiu todas as aulas publicadas.' : `Próxima aula: ${lessonTitle(courseMap, summary.resume)}.`} ${summary.percent}% do curso feito.${streakSentence(seq)}`;
  }
}

function paintLesson(courseMap, summary) {
  const article = document.querySelector('article[data-lesson]');
  if (!article) return;
  const slug = article.dataset.lesson;
  const lesson = summary.modules.flatMap(m => m.lessons).find(a => a.slug === slug);
  if (!lesson) return;
  const badge = article.querySelector('[data-lesson-state]');
  const sentence = article.querySelector('[data-lesson-sentence]');
  if (badge) badge.hidden = !lesson.completed;
  if (sentence) {
    sentence.textContent = lesson.completed
      ? summary.complete
        ? 'Aula concluída. Você terminou todas as aulas publicadas: o certificado está liberado.'
        : 'Aula concluída. Pode seguir para a próxima.'
      : lesson.solved > 0
        ? `Você resolveu ${lesson.solved} de ${lesson.total} exercícios desta aula.`
        : 'Resolva os exercícios desta aula para marcar como concluída.';
    sentence.classList.toggle('status-ok', lesson.completed);
  }
}

function paintExtras(progress) {
  for (const li of document.querySelectorAll('[data-extra]')) {
    const solved = !!progress.exercises[li.dataset.extra]?.ok;
    li.classList.toggle('completed', solved);
    const state = li.querySelector('[data-state]');
    if (state) state.textContent = solved ? 'resolvido' : '';
  }
  const badge = document.querySelector('[data-extra-state]');
  const section = document.querySelector('.exercise-page [data-exercise]');
  if (badge && section) badge.hidden = !progress.exercises[section.dataset.exercise]?.ok;
}

async function paint() {
  const progress = readProgress();
  paintExtras(progress);
  const courseMap = await loadCourseMap();
  if (!courseMap) return;
  const summary = courseSummary(progress, courseMap);
  const seq = calculateStreak(progress.days);
  paintCourseMap(courseMap, summary, seq);
  paintHome(courseMap, summary, seq);
  paintLesson(courseMap, summary);
}

export function init() {
  const article = document.querySelector('article[data-lesson]');
  if (article) saveProgress(recordVisit(readProgress(), article.dataset.lesson));
  paint();
  document.addEventListener('cdz:progress', paint);
  window.addEventListener('storage', ev => {
    if (!ev.key || ev.key.startsWith('cdz:')) paint();
  });
}
