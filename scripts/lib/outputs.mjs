// Runs every example of the content in Pyodide, so that the page already brings the real output of each one.
import { allExamples } from './content.mjs';
import { exampleKey } from './templates/code.mjs';
import { createPython } from './python.mjs';

/** The glossary and the loose examples are not content documents: they get in here with the same format. */
function documentsWithExamples({ course, extras, errors, guides, glossary }, looseExamples) {
  const asDocument = (file, blocks) => ({ file, blocks: [{ type: 'md', blocks }] });
  return [
    ...course.modules.flatMap(mod => mod.lessons),
    ...extras.exercises,
    ...errors,
    ...guides,
    ...glossary.map(t => asDocument(`glossary (${t.term})`, t.blocks)),
    ...Object.entries(looseExamples).map(([file, text]) =>
      asDocument(file, [{ type: 'code', info: 'python', text, line: 1 }])
    ),
  ];
}

/**
 * @param looseExamples examples written directly in the pages: { where: code }
 * @returns {Promise<{outputs: Map<string, object>, pythonVersion: string}>}
 */
export async function runExamples(content, looseExamples = {}) {
  const py = createPython();
  const outputs = new Map();
  for (const doc of documentsWithExamples(content, looseExamples)) {
    for (const ex of allExamples(doc)) {
      const key = exampleKey(ex.code, ex.inputs);
      if (outputs.has(key)) continue;
      const r = await py.execute({ code: ex.code, inputs: ex.inputs }, { timeoutMs: 8000 });
      checkOutput(r, ex, `${doc.file}:${ex.line}`);
      outputs.set(key, r);
    }
  }
  const version = await py.execute({
    code: 'import sys\nprint(f"{sys.version_info.major}.{sys.version_info.minor}")',
  });
  await py.close();
  return { outputs, pythonVersion: version.output.trim() };
}

function checkOutput(r, ex, where) {
  if (r.timedOut) throw new Error(`${where}: the example took too long. Run "npm run validate".`);
  if (!!r.error !== !!ex.expectsError)
    throw new Error(
      `${where}: the example ${r.error ? 'raised an error' : 'should raise an error and did not'}. Run "npm run validate".`
    );
}
