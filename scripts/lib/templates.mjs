// HTML templates of the site. Everything variable goes through esc().
import { esc } from '../../src/js/core/escape.js';
import { createBlocks } from './templates/blocks.mjs';
import { createCode } from './templates/code.mjs';
import { createExercise } from './templates/exercise.mjs';
import { createLayout } from './templates/layout.mjs';

export { exampleKey } from './templates/code.mjs';

export function createTemplates(site) {
  const { config, version } = site;
  const url = path => `${config.basePath}${path}`;
  const abs = path => `${config.baseUrl}${path}`;
  const asset = path => `${config.basePath}/assets/v-${version}/${path}`;

  const code = createCode(site, url);
  const { md, mdInline } = code;
  const blocks = createBlocks(config, mdInline);
  const { quizHtml, faqHtml } = blocks;
  const exerciseHtml = createExercise(site, md);
  const layout = createLayout(site, { url, abs, asset }, blocks.ad);
  const organization = { '@type': 'Organization', name: config.name, url: abs('/') };

  /** Renders the top-level blocks of a document (md, exercise, quiz, faq). */
  function documentBody(doc, opts = {}) {
    let html = '';
    let n = 0;
    const faqs = [];
    let openedExercises = false;
    for (const b of doc.blocks) {
      if (b.type === 'md') html += `<div class="prose">${md(b.blocks)}</div>\n`;
      else if (b.type === 'exercise') {
        if (!openedExercises && opts.exercisesTitle) {
          html += `<h2 id="exercicios" class="section-title">${esc(opts.exercisesTitle)}</h2>\n<p class="exercises-intro">Escreva o código, toque em <strong>Verificar</strong> e veja o resultado na hora. Travou? Abra uma dica.</p>\n`;
          openedExercises = true;
        }
        n += 1;
        html += exerciseHtml(b, { number: n, ...opts.exercise });
      } else if (b.type === 'quiz') html += quizHtml(b, doc.slug);
      else if (b.type === 'faq') {
        html += faqHtml(b.items);
        faqs.push(...b.items);
      }
    }
    return { html, faqs };
  }

  return { url, abs, asset, ...code, ...blocks, exerciseHtml, documentBody, layout, organization };
}
