// Every page of the site, in sitemap order. Each one is a description (path, title, body...);
// scripts/build.mjs is what adds the layout and writes to disk.
import { published } from './common.mjs';
import { coursePages } from './course.mjs';
import { errorPages } from './errors.mjs';
import { exercisePages } from './exercises.mjs';
import { certificatePage, interpreterPage, notFoundPage, progressPage } from './tools.mjs';
import { glossaryPages } from './glossary.mjs';
import { guidePages } from './guides.mjs';
import { homePage } from './home.mjs';
import { contactPage, aboutPage } from './institutional.mjs';
import { privacyPage, termsPage } from './legal.mjs';

/** Counts that appear on more than one page and in the build summary. */
export function count({ course, extras }) {
  const lessons = course.modules.flatMap(mod => mod.lessons);
  const publishedLessons = lessons.filter(published);
  return {
    publishedLessons: publishedLessons.length,
    skeletonLessons: lessons.length - publishedLessons.length,
    lessonExercises: publishedLessons.reduce((n, a) => n + a.exercises.length, 0),
    extras: extras.exercises.length,
  };
}

/** @param {{site: object, m: object, content: object}} input m = HTML templates; content = loadAll() */
export function allPages({ site, m, content }) {
  const lessonsInOrder = content.course.modules.flatMap(mod => mod.lessons);
  const publishedLessons = lessonsInOrder.filter(published);
  const ctx = { site, m, ...content, lessonsInOrder, publishedLessons, numbers: count(content) };
  return [
    homePage(ctx),
    aboutPage(ctx),
    contactPage(ctx),
    privacyPage(ctx),
    termsPage(ctx),
    progressPage(ctx),
    certificatePage(ctx),
    interpreterPage(ctx),
    notFoundPage(ctx),
    ...coursePages(ctx),
    ...exercisePages(ctx),
    ...errorPages(ctx),
    ...guidePages(ctx),
    ...glossaryPages(ctx),
  ];
}
