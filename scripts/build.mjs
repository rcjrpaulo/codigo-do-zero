#!/usr/bin/env node
// npm run build  ->  generates the static site in dist/
// Environment variables (used only by the tests):
//   SITE_CONFIG=/path/to/config.json   uses another configuration file
//   OUTPUT=dir                         generates into another folder (relative to the project root)
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { supportFiles } from './lib/support-files.mjs';
import { readConfig } from './lib/config.mjs';
import { ROOT, loadAll } from './lib/content.mjs';
import { createTemplates } from './lib/templates.mjs';
import { copyPyodide, compressedSizeMB, readPyodideVersion } from './lib/pyodide.mjs';
import { runExamples } from './lib/outputs.mjs';
import { filesVersion } from './lib/version.mjs';
import { published } from './pages/common.mjs';
import { count, allPages } from './pages/index.mjs';
import { HOME_EXAMPLE } from './pages/home.mjs';

const start = Date.now();
const DIST = join(ROOT, process.env.OUTPUT || 'dist');
const BROWSER_DIRS = ['css', 'js', 'py'];

/** Course map as JSON: the JavaScript of the pages crosses it with the progress saved on the device. */
const buildCourseMap = ({ course, extras }) => ({
  course: course.title,
  modules: course.modules.map(mod => ({
    id: mod.id,
    title: mod.title,
    lessons: mod.lessons.map(a => ({
      slug: a.slug,
      title: a.meta.title,
      minutes: a.meta.minutes,
      published: published(a),
      exercises: a.exercises.map(x => x.globalId),
    })),
  })),
  extras: extras.exercises.map(d => d.exercise.globalId),
});

function write(path, content) {
  const target = join(DIST, path);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, content);
}

/** Adds the layout and writes the page. The body is built here so we know whether the page uses Python (it changes its CSP). */
function writePage(site, m, p) {
  site.usedPython = false;
  const body = p.body();
  write(
    p.path.endsWith('/') ? `${p.path}index.html` : p.path,
    m.layout({ ...p, body, python: p.python || site.usedPython })
  );
}

/** Repeated or overlong titles and descriptions hurt search ranking: the build stops. */
function checkMetadata(pages) {
  const seen = { title: new Map(), description: new Map() };
  for (const p of pages) {
    const fields = { title: p.fullTitle || p.title, description: p.description };
    for (const [field, value] of Object.entries(fields)) {
      if (seen[field].has(value))
        throw new Error(`${field} repeated in ${p.path} and ${seen[field].get(value)}: "${value}"`);
      seen[field].set(value, p.path);
    }
    if (p.description.length > 175) throw new Error(`description too long (${p.description.length}) in ${p.path}`);
  }
}

const config = readConfig(process.env.SITE_CONFIG || join(ROOT, 'site.config.json'));
const pyodideVersion = readPyodideVersion();
const content = loadAll();
const { outputs, pythonVersion } = await runExamples(content, { home: HOME_EXAMPLE });
const courseMap = buildCourseMap(content);
const version = filesVersion(join(ROOT, 'src'), BROWSER_DIRS, [courseMap, config]);
const site = {
  config,
  version,
  outputs,
  pyodideVersion,
  pythonVersion,
  pythonSize: compressedSizeMB(),
  limitSeconds: 15,
  year: new Date().getFullYear(),
  longDate: '30 de dezembro de 2026',
  publishedErrors: new Set(content.errors.map(e => e.slug)),
  usedPython: false,
};
const m = createTemplates(site);
const pages = allPages({ site, m, content });

rmSync(DIST, { recursive: true, force: true });
for (const p of pages) writePage(site, m, p);
const assets = join('assets', `v-${version}`);
for (const dir of BROWSER_DIRS) cpSync(join(ROOT, 'src', dir), join(DIST, assets, dir), { recursive: true });
write(join(assets, 'data', 'course.json'), JSON.stringify(courseMap));
copyPyodide(join(DIST, 'assets', `pyodide-${pyodideVersion}`), pyodideVersion);
// Files that go to the root as they are (a CNAME, for example). The folder is optional.
if (existsSync(join(ROOT, 'src', 'static'))) cpSync(join(ROOT, 'src', 'static'), DIST, { recursive: true });
for (const [path, text] of supportFiles(config, pages, m.abs)) write(path, text);
checkMetadata(pages);

// ---------- summary ----------
const numbers = count(content);
const color = (n, t) => (process.stdout.isTTY ? `\u001b[${n}m${t}\u001b[0m` : t);
console.log(
  `Build ready in ${((Date.now() - start) / 1000).toFixed(1)}s: ${pages.length} pages in ${DIST.replace(ROOT, '')}/ (version ${version})`
);
console.log(
  `  published lessons: ${numbers.publishedLessons} of ${numbers.publishedLessons + numbers.skeletonLessons} | lesson exercises: ${numbers.lessonExercises} | extras: ${numbers.extras} | errors: ${content.errors.length} | guides: ${content.guides.length} | terms: ${content.glossary.length}`
);
console.log(
  `  Pyodide ${pyodideVersion} (Python ${pythonVersion}), about ${site.pythonSize} MB compressed; ${outputs.size} examples executed to generate the outputs`
);
if (!config.contactEmail) {
  console.log(color('1;33', '\n  WARNING: "contactEmail" is empty in site.config.json.'));
  console.log(
    color(
      '1;33',
      '  Fill it in before turning on ads or analytics: the Privacy Policy needs a contact channel (LGPD, the Brazilian data protection law)'
    )
  );
  console.log(
    color('1;33', '  and the /.well-known/security.txt file is only generated when this field is filled in.\n')
  );
  if (config.hasConsent)
    console.log(color('1;31', '  AdSense/GA4 are configured WITHOUT a contact e-mail. Do not publish like this.\n'));
}
