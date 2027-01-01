// Parsing of a document's body: separates the Markdown from the ":::" directives.
import { ContentError } from '../frontmatter.mjs';
import { splitFences } from '../markdown.mjs';
import { hasText } from './common.mjs';
import { buildExercise } from './exercise.mjs';
import { parseFaq, parseQuiz } from './quiz-faq.mjs';

const RE_DIRECTIVE = /^:::([a-z-]+)(?:\s+(.*?))?\s*$/;

function tokens(body, startLine) {
  const output = [];
  for (const block of splitFences(body, startLine)) {
    if (block.type === 'code') {
      output.push(block);
      continue;
    }
    let current = null;
    block.lines.forEach((line, k) => {
      const d = RE_DIRECTIVE.exec(line);
      if (d) {
        output.push({ type: 'directive', name: d[1], arg: d[2] || '', line: block.line + k });
        current = null;
        return;
      }
      if (!current) {
        current = { type: 'lines', lines: [], line: block.line + k };
        output.push(current);
      }
      current.lines.push(line);
    });
  }
  return output;
}

const EXERCISE_SECTIONS = ['starter', 'hint', 'solution', 'test'];

/** Newly opened block: { type, line, blocks } or, for an exercise, { type, line, id, sections }. */
function openBlock(f, file) {
  if (f.name === 'exercise')
    return {
      type: 'exercise',
      id: f.arg,
      line: f.line,
      sections: [{ name: 'header', blocks: [], line: f.line }],
    };
  if (f.name === 'quiz' || f.name === 'faq') return { type: f.name, line: f.line, blocks: [] };
  throw new ContentError(
    file,
    `directive ":::${f.name}" out of place (only :::exercise <id>, :::quiz and :::faq fit here)`,
    f.line
  );
}

function closeBlock(open, file) {
  if (open.type === 'quiz') return { type: 'quiz', questions: parseQuiz(open.blocks, file) };
  if (open.type === 'faq') return { type: 'faq', items: parseFaq(open.blocks, file) };
  return { type: 'exercise', ...buildExercise(open.id, open.sections, file, open.line) };
}

function openSection(open, f, file) {
  if (open.type !== 'exercise' || !EXERCISE_SECTIONS.includes(f.name))
    throw new ContentError(
      file,
      `directive ":::${f.name}" unexpected inside :::${open.type} opened on line ${open.line} (missing :::end?)`,
      f.line
    );
  open.sections.push({ name: f.name, arg: f.arg, blocks: [], line: f.line });
}

function readTokens(body, file, startLine) {
  try {
    return tokens(body, startLine);
  } catch (e) {
    throw new ContentError(file, e.message);
  }
}

/**
 * Parses a document's body and returns the list of top-level blocks:
 *   {type:'md', blocks}, {type:'exercise', ...}, {type:'quiz', questions}, {type:'faq', items}
 */
export function parseBody(body, file, startLine = 1) {
  const output = [];
  let md = null;
  let open = null;
  for (const f of readTokens(body, file, startLine)) {
    if (f.type !== 'directive' && open) {
      (open.sections?.at(-1) ?? open).blocks.push(f);
    } else if (f.type !== 'directive') {
      if (!md) {
        md = { type: 'md', blocks: [] };
        output.push(md);
      }
      md.blocks.push(f);
    } else if (!open) {
      md = null;
      open = openBlock(f, file);
    } else if (f.name === 'end') {
      output.push(closeBlock(open, file));
      open = null;
    } else {
      openSection(open, f, file);
    }
  }
  if (open)
    throw new ContentError(file, `:::${open.type} opened on line ${open.line} and never closed with :::end`);
  return output.filter(b => b.type !== 'md' || hasText(b.blocks));
}
