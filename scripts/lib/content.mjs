// Reads and checks the STRUCTURE of all the content (lessons, extra exercises, error pages,
// guides and glossary). It does not run Python: that is the job of scripts/validate.mjs.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, basename, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { splitFrontMatter, validateMeta, ContentError } from './frontmatter.mjs';
import { RE_SLUG } from './content/common.mjs';
import { parseBody } from './content/body.mjs';
import { SCHEMAS } from './content/schemas.mjs';
import { examplesOf } from './content/examples.mjs';
import { parseGlossary } from './content/glossary.mjs';

export { parseBody } from './content/body.mjs';
export { parsePythonInfo, allExamples } from './content/examples.mjs';

export const ROOT = fileURLToPath(new URL('../../', import.meta.url));
// The CONTENT environment variable changes the content folder (used only by the validator tests).
export const CONTENT_DIR = process.env.CONTENT ? resolve(process.env.CONTENT) : join(ROOT, 'content');

function readDocument(path, type) {
  const file = path.replace(ROOT, '');
  const slug = basename(path, '.md');
  if (!RE_SLUG.test(slug) || slug.length > 60)
    throw new ContentError(
      file,
      'invalid file name: use only unaccented lowercase letters, numbers and hyphens, ending in .md'
    );
  const { meta: raw, body, bodyLine } = splitFrontMatter(readFileSync(path, 'utf8'), file);
  const meta = validateMeta(raw, SCHEMAS[type], file);
  return { file, slug, meta, body, bodyLine };
}

const markdownFiles = dir =>
  existsSync(dir)
    ? readdirSync(dir)
        .filter(f => f.endsWith('.md'))
        .sort()
        .map(f => join(dir, f))
    : [];

function readJson(path) {
  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch (e) {
    throw new ContentError(path.replace(ROOT, ''), `invalid JSON: ${e.message}`);
  }
}

export function loadCourse() {
  const dir = join(CONTENT_DIR, 'courses', 'python');
  const course = readJson(join(dir, 'course.json'));
  const filePath = 'content/courses/python/course.json';
  for (const key of ['title', 'description', 'modules'])
    if (!course[key]) throw new ContentError(filePath, `missing "${key}"`);
  const files = new Map(markdownFiles(join(dir, 'lessons')).map(c => [basename(c, '.md'), c]));
  const used = new Set();
  const moduleIds = new Set();
  const modules = course.modules.map((m, im) => {
    if (!RE_SLUG.test(m.id || '') || moduleIds.has(m.id))
      throw new ContentError(filePath, `module ${im + 1}: invalid or repeated id`);
    moduleIds.add(m.id);
    if (!m.title || !m.description || !Array.isArray(m.lessons) || !m.lessons.length)
      throw new ContentError(filePath, `module "${m.id}": title, description or lessons missing`);
    const lessons = m.lessons.map(slug => {
      if (used.has(slug)) throw new ContentError(filePath, `lesson "${slug}" appears more than once`);
      if (!files.has(slug))
        throw new ContentError(
          filePath,
          `lesson "${slug}" is in course.json but there is no content/courses/python/lessons/${slug}.md`
        );
      used.add(slug);
      return readLesson(files.get(slug), m);
    });
    return { id: m.id, title: m.title, description: m.description, lessons };
  });
  for (const slug of files.keys())
    if (!used.has(slug))
      throw new ContentError(
        `content/courses/python/lessons/${slug}.md`,
        'the lesson exists but is not listed in course.json'
      );
  return { slug: 'python', title: course.title, description: course.description, modules };
}

function checkUniqueIds(doc) {
  const ids = new Set();
  for (const b of doc.blocks) {
    if (b.type !== 'exercise') continue;
    if (ids.has(b.id)) throw new ContentError(doc.file, `repeated exercise id: "${b.id}"`);
    ids.add(b.id);
    b.globalId = `${doc.slug}.${b.id}`;
  }
}

function readLesson(path, module) {
  const doc = readDocument(path, 'lesson');
  doc.module = { id: module.id, title: module.title };
  if (doc.meta.status === 'skeleton') {
    if (!doc.meta['planned-exercises'] || doc.meta['planned-exercises'].length < 2) {
      throw new ContentError(doc.file, 'a skeleton lesson needs "planned-exercises" with at least 2 items');
    }
    doc.blocks = [];
    doc.exercises = [];
    return doc;
  }
  doc.blocks = parseBody(doc.body, doc.file, doc.bodyLine);
  checkUniqueIds(doc);
  doc.exercises = doc.blocks.filter(b => b.type === 'exercise');
  const quizzes = doc.blocks.filter(b => b.type === 'quiz');
  if (doc.exercises.length < 2 || doc.exercises.length > 6)
    throw new ContentError(doc.file, `a complete lesson needs 2 to 6 exercises (it has ${doc.exercises.length})`);
  if (quizzes.length !== 1) throw new ContentError(doc.file, 'a complete lesson needs exactly one :::quiz');
  if (quizzes[0].questions.length < 2) throw new ContentError(doc.file, 'the lesson quiz needs at least 2 questions');
  doc.quiz = quizzes[0];
  const examples = doc.blocks.filter(b => b.type === 'md').flatMap(b => examplesOf(b.blocks, doc.file));
  if (!examples.length)
    throw new ContentError(doc.file, 'a complete lesson needs at least one runnable example (```python block)');
  if (doc.blocks[0]?.type !== 'md')
    throw new ContentError(doc.file, 'the lesson must start with the explanation, before the first exercise');
  return doc;
}

export function loadExtraExercises() {
  const dir = join(CONTENT_DIR, 'exercises');
  const topics = readJson(join(dir, 'topics.json'));
  const filePath = 'content/exercises/topics.json';
  if (!Array.isArray(topics) || !topics.length) throw new ContentError(filePath, 'must be a list of topics');
  const ids = new Set();
  for (const a of topics) {
    if (!RE_SLUG.test(a.id || '') || ids.has(a.id) || !a.title || !a.description)
      throw new ContentError(filePath, `invalid or repeated topic: ${JSON.stringify(a)}`);
    ids.add(a.id);
  }
  const exercises = markdownFiles(dir).map(path => {
    const doc = readDocument(path, 'exercise');
    if (!ids.has(doc.meta.topic))
      throw new ContentError(doc.file, `topic "${doc.meta.topic}" does not exist in topics.json`);
    const body = `:::exercise ${doc.slug}\ntitle: ${doc.meta.title}\n\n${doc.body}\n:::end\n`;
    const blocks = parseBody(body, doc.file, doc.bodyLine - 3);
    if (blocks.length !== 1 || blocks[0].type !== 'exercise')
      throw new ContentError(
        doc.file,
        'the extra exercise file has content outside the format (statement, :::starter, :::hint, :::solution, :::test)'
      );
    attachExercise(doc, blocks);
    return doc;
  });
  return { topics, exercises };
}

function attachExercise(doc, blocks) {
  // The title of the extra exercise comes from the front matter.
  const ex = blocks[0];
  ex.title = doc.meta.title;
  ex.globalId = `extra.${doc.slug}`;
  doc.blocks = blocks;
  doc.exercise = ex;
}

function readSimplePages(dir, type) {
  return markdownFiles(join(CONTENT_DIR, dir))
    .map(path => {
      const doc = readDocument(path, type);
      doc.blocks = parseBody(doc.body, doc.file, doc.bodyLine);
      if (doc.blocks.some(b => b.type === 'exercise' || b.type === 'quiz'))
        throw new ContentError(doc.file, `pages of ${dir} do not accept :::exercise or :::quiz`);
      if (!doc.blocks.some(b => b.type === 'md')) throw new ContentError(doc.file, 'page without text');
      return doc;
    })
    .sort((a, b) => a.meta.order - b.meta.order || a.slug.localeCompare(b.slug));
}

export const loadErrorPages = () => readSimplePages('errors', 'error');
export const loadGuides = () => readSimplePages('guides', 'guide');
export const loadGlossary = () => parseGlossary(join(CONTENT_DIR, 'glossary.md'));

export function loadAll() {
  const course = loadCourse();
  const extras = loadExtraExercises();
  const errors = loadErrorPages();
  const guides = loadGuides();
  const glossary = loadGlossary();
  return { course, extras, errors, guides, glossary };
}
