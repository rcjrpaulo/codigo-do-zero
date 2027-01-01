// Python examples written in the content: the options after ```python and the list of what has to run.
import { ContentError } from '../frontmatter.mjs';

/**
 * Interprets the text after ```python in a code block.
 *   python                      runnable example; must run without errors
 *   python error                example that MUST raise an error (any error)
 *   python error=NameError      example that MUST raise exactly this error
 *   python static               only shows the code; it is not run or validated
 *   python inputs=Ana|20        runs with these lines in the inputs field (separated by |)
 * The options can be combined: "python error=ValueError inputs=abc".
 */
export function parsePythonInfo(info) {
  const m = /^python(?:\s+(.*))?$/.exec(info.trim());
  if (!m) return null;
  const opts = { static: false, expectsError: null, inputs: [] };
  let rest = (m[1] || '').trim();
  const inputsMatch = /(?:^|\s)inputs=(.*)$/.exec(rest);
  if (inputsMatch) {
    opts.inputs = inputsMatch[1].split('|');
    rest = rest.slice(0, inputsMatch.index).trim();
  }
  for (const word of rest.split(/\s+/).filter(Boolean)) {
    if (word === 'static') opts.static = true;
    else if (word === 'error') opts.expectsError = true;
    else if (/^error=[A-Za-z]+$/.test(word)) opts.expectsError = word.slice(6);
    else throw new Error(`unknown option after \`\`\`python: "${word}"`);
  }
  return opts;
}

/** Lists the Python examples (```python blocks) of a list of md blocks. */
export function examplesOf(markdownBlocks, file) {
  const examples = [];
  for (const b of markdownBlocks) {
    if (b.type !== 'code') continue;
    let opts;
    try {
      opts = parsePythonInfo(b.info);
    } catch (e) {
      throw new ContentError(file, e.message, b.line);
    }
    if (opts && !opts.static) examples.push({ code: b.text, ...opts, line: b.line });
  }
  return examples;
}

/** Every runnable example of a document, including those in statements, hints and explanations. */
export function allExamples(doc) {
  const list = [];
  for (const block of doc.blocks) {
    if (block.type === 'md') list.push(...examplesOf(block.blocks, doc.file));
    if (block.type === 'exercise') {
      list.push(...examplesOf(block.statement, doc.file));
      for (const d of block.hints) list.push(...examplesOf(d, doc.file));
      list.push(...examplesOf(block.solution.explanation, doc.file));
    }
  }
  return list;
}
