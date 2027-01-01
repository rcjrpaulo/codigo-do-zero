// Parsing of the :::exercise block: statement, starter code, hints, solution and test cases.
import { ContentError } from '../frontmatter.mjs';
import { RE_SLUG, hasText } from './common.mjs';

const RE_FILE_NAME = /^[A-Za-z0-9_][A-Za-z0-9_.-]{0,40}$/;

/** Loose line inside :::test: "mode: ..." or "seed: ...". */
function readTestCaseOption(testCase, text, file, line) {
  const m = /^(mode|seed):\s*(.+)$/.exec(text);
  if (!m)
    throw new ContentError(
      file,
      `unexpected line inside :::test: "${text}" (only "mode: exact|contains" and "seed: number"; the rest goes in code blocks)`,
      line
    );
  const [, name, value] = m;
  if (name === 'mode') {
    if (!['exact', 'contains'].includes(value))
      throw new ContentError(file, 'the test mode must be "exact" or "contains"', line);
    testCase.mode = value;
  } else {
    if (!/^\d{1,9}$/.test(value)) throw new ContentError(file, 'seed must be an integer', line);
    testCase.seed = Number(value);
  }
}

function readTestCaseFile(target, type, name, block, file) {
  if (!RE_FILE_NAME.test(name))
    throw new ContentError(file, `invalid file name in \`\`\`${type}: "${name}"`, block.line);
  target[name] = block.text;
}

function readTestCaseBlock(testCase, block, file) {
  const [type, ...rest] = block.info.split(/\s+/);
  const name = rest.join(' ');
  if (type === 'input') testCase.input = block.text === '' ? [] : block.text.split('\n');
  else if (type === 'output') testCase.output = block.text;
  else if (type === 'call') testCase.call = block.text.trim();
  else if (type === 'expected') testCase.expected = block.text.trim();
  else if (type === 'file') readTestCaseFile(testCase.files, type, name, block, file);
  else if (type === 'expected-file') readTestCaseFile(testCase.expectedFiles, type, name, block, file);
  else
    throw new ContentError(
      file,
      `unknown block inside :::test: \`\`\`${block.info} (accepted: input, output, call, expected, file <name>, expected-file <name>)`,
      block.line
    );
}

function readTestCase(name, blocks, file, line) {
  const testCase = { name: name || '', input: [], mode: 'exact', files: {}, expectedFiles: {} };
  for (const block of blocks) {
    if (block.type === 'code') readTestCaseBlock(testCase, block, file);
    else
      block.lines.forEach((l, k) => {
        if (l.trim()) readTestCaseOption(testCase, l.trim(), file, block.line + k);
      });
  }
  if ((testCase.call === undefined) !== (testCase.expected === undefined)) {
    throw new ContentError(file, 'a test with ```call also needs ```expected (and vice versa)', line);
  }
  if (testCase.output === undefined && testCase.call === undefined && !Object.keys(testCase.expectedFiles).length) {
    throw new ContentError(
      file,
      'test with nothing to check: include ```output, or ```call + ```expected, or ```expected-file',
      line
    );
  }
  return testCase;
}

const isPython = b => b.type === 'code' && /^python\b/.test(b.info);

/** One reader per section: puts into `ex` what the section brings. */
const READERS = {
  /** Title on the first line with text; the rest is the statement. */
  header(ex, sec) {
    ex.statement = sec.blocks.map(b => (b.type === 'lines' ? { ...b, lines: [...b.lines] } : b));
    const lines = ex.statement[0]?.lines;
    if (!lines) return;
    while (lines.length && lines[0].trim() === '') lines.shift();
    const t = /^title:\s*(.+)$/.exec(lines[0] || '');
    if (!t) return;
    ex.title = t[1].trim().replace(/^"(.*)"$/, '$1');
    lines.shift();
  },
  starter(ex, sec, file) {
    const codes = sec.blocks.filter(b => b.type === 'code');
    if (codes.length !== 1 || !isPython(codes[0]))
      throw new ContentError(file, ':::starter needs exactly one ```python block', sec.line);
    ex.starter = codes[0].text;
  },
  hint(ex, sec, file) {
    if (!hasText(sec.blocks)) throw new ContentError(file, 'empty :::hint', sec.line);
    ex.hints.push(sec.blocks);
  },
  solution(ex, sec, file) {
    if (ex.solution) throw new ContentError(file, 'exercise with more than one :::solution', sec.line);
    const reference = sec.blocks.find(isPython);
    if (!reference)
      throw new ContentError(
        file,
        ':::solution needs a ```python block with the reference solution',
        sec.line
      );
    ex.solution = { code: reference.text, explanation: sec.blocks.filter(b => b !== reference) };
  },
  test(ex, sec, file) {
    ex.testCases.push(readTestCase(sec.arg, sec.blocks, file, sec.line));
  },
};

/** What every exercise must have, in the order the author writes it: [is it missing?, message]. */
const REQUIREMENTS = [
  [ex => !ex.title, 'missing "title: ..." on the first line'],
  [ex => !hasText(ex.statement), 'missing the statement'],
  [ex => ex.hints.length < 2, 'needs at least 2 hints (:::hint), from the lightest to the most direct'],
  [ex => !ex.solution, 'missing the :::solution'],
  [ex => !ex.solution.code.trim(), 'empty solution'],
  [ex => !hasText(ex.solution.explanation), 'the solution needs a text explanation after the code'],
  [ex => !ex.testCases.length, 'needs at least 1 test (:::test)'],
];

export function buildExercise(id, sections, file, line) {
  if (!RE_SLUG.test(id) || id.length > 50)
    throw new ContentError(
      file,
      `invalid exercise id: "${id}" (use lowercase letters, numbers and hyphens)`,
      line
    );
  const ex = { id, title: '', statement: [], starter: '', hints: [], solution: null, testCases: [], line };
  for (const sec of sections) READERS[sec.name](ex, sec, file);
  const missing = REQUIREMENTS.find(([failed]) => failed(ex));
  if (missing) throw new ContentError(file, `exercise "${id}": ${missing[1]}`, line);
  ex.testCases.forEach((t, n) => {
    if (!t.name) t.name = `Teste ${n + 1}`;
  });
  return ex;
}
