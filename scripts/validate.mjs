#!/usr/bin/env node
// npm run validate
// Actually RUNS, in the same Pyodide as the site, everything the content promises:
//   1. the reference solution of each exercise passes all of its test cases;
//   2. the starter code (or empty code) does NOT pass all the test cases (otherwise they test nothing);
//   3. every runnable example (```python) runs without errors, and every example marked with "error" fails;
//   4. the structure of each file follows the format documented in the README.
// Usage: npm run validate               (everything)
//        npm run validate -- snippet    (only files whose path contains "snippet")
import { loadAll, allExamples } from './lib/content.mjs';
import { createPython } from './lib/python.mjs';
import { gradeTestCase, buildRequest } from '../src/js/core/grading.js';

const filter = process.argv[2] || '';
const color = (n, t) => (process.stdout.isTTY ? `\u001b[${n}m${t}\u001b[0m` : t);
const failures = [];
const fail = (where, msg) => {
  failures.push(`${where}: ${msg}`);
};

let everything;
try {
  everything = loadAll();
} catch (e) {
  console.error(color(31, `FORMAT ERROR\n  ${e.message}`));
  process.exit(1);
}

const py = createPython();
const counts = { lessons: 0, skeletons: 0, exercises: 0, testCases: 0, examples: 0 };

async function checkExercise(doc, ex) {
  const where = `${doc.file} [${ex.id}]`;
  counts.exercises += 1;
  let passedWithStarter = true;
  for (const testCase of ex.testCases) {
    counts.testCases += 1;
    const r = await py.execute(buildRequest(ex.solution.code, testCase), { timeoutMs: 8000 });
    const v = gradeTestCase(testCase, r);
    if (!v.passed) {
      let detail = v.message;
      if (v.error) detail += `\n${v.error.text}`;
      if (v.expected !== undefined) detail += `\n--- expected ---\n${v.expected}\n--- actual ---\n${v.actual}`;
      fail(where, `the reference solution does NOT pass the test case "${testCase.name}": ${detail}`);
    }
    const starterResult = await py.execute(buildRequest(ex.starter, testCase), { timeoutMs: 8000 });
    if (!gradeTestCase(testCase, starterResult).passed) passedWithStarter = false;
  }
  if (passedWithStarter)
    fail(where, 'the starter code (or empty code) already passes all the test cases: they check nothing');
}

async function checkExamples(doc) {
  for (const ex of allExamples(doc)) {
    counts.examples += 1;
    const where = `${doc.file}:${ex.line}`;
    const r = await py.execute({ code: ex.code, inputs: ex.inputs }, { timeoutMs: 8000 });
    if (r.timedOut) {
      fail(where, 'the example took too long (infinite loop?). Use ```python static if the idea is only to show it');
      continue;
    }
    if (r.output_truncated) {
      fail(where, 'the example prints too much text');
      continue;
    }
    if (ex.expectsError) {
      if (!r.error) fail(where, 'the example is marked with "error", but ran without one');
      else if (typeof ex.expectsError === 'string' && r.error.type !== ex.expectsError)
        fail(where, `the example should raise ${ex.expectsError}, but it raised ${r.error.type}`);
    } else if (r.error) {
      fail(where, `the example raises an error:\n${r.error.text}`);
    }
  }
}

const passes = doc => !filter || doc.file.includes(filter);

for (const module of everything.course.modules) {
  for (const lesson of module.lessons) {
    if (lesson.meta.status === 'skeleton') {
      counts.skeletons += 1;
      continue;
    }
    counts.lessons += 1;
    if (!passes(lesson)) continue;
    for (const ex of lesson.exercises) await checkExercise(lesson, ex);
    await checkExamples(lesson);
  }
}
for (const doc of everything.extras.exercises) {
  if (!passes(doc)) continue;
  await checkExercise(doc, doc.exercise);
  await checkExamples(doc);
}
for (const doc of [...everything.errors, ...everything.guides]) {
  if (!passes(doc)) continue;
  await checkExamples(doc);
}
if (!filter || 'content/glossary.md'.includes(filter)) {
  for (const term of everything.glossary)
    await checkExamples({
      file: `content/glossary.md (${term.term})`,
      blocks: [{ type: 'md', blocks: term.blocks }],
    });
}
await py.close();

console.log(`Python ${py.version ? `(Pyodide ${py.version})` : ''}`);
console.log(
  `Complete lessons: ${counts.lessons} | skeleton lessons: ${counts.skeletons} | extra exercises: ${everything.extras.exercises.length}`
);
console.log(
  `Checked${filter ? ` (filter "${filter}")` : ''}: ${counts.exercises} exercises, ${counts.testCases} tests, ${counts.examples} runnable examples`
);
if (failures.length) {
  console.error(color(31, `\n${failures.length} PROBLEM(S):`));
  for (const f of failures) console.error(color(31, `\n- ${f}`));
  process.exit(1);
}
console.log(color(32, 'All good: every solution passes its test cases and every example runs.'));
