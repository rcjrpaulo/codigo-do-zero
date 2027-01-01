// Parsing of the :::quiz and :::faq blocks.
import { ContentError } from '../frontmatter.mjs';

export function parseQuiz(blocks, file) {
  const questions = [];
  let current = null;
  for (const block of blocks) {
    if (block.type === 'code')
      throw new ContentError(file, 'the quiz does not accept code blocks; use `code` on the same line', block.line);
    block.lines.forEach((line, k) => {
      const l = line.trim();
      if (!l) return;
      const n = block.line + k;
      const marker = l[0];
      const text = l.slice(1).trim();
      if (l[1] !== ' ' || !text)
        throw new ContentError(
          file,
          `invalid quiz line: "${l}" (use "? question", "- wrong", "+ correct", "= explanation")`,
          n
        );
      if (marker === '?') {
        current = { question: text, options: [], correct: -1, explanation: '' };
        questions.push(current);
        return;
      }
      if (!current) throw new ContentError(file, 'the quiz must start with a "? question" line', n);
      if (marker === '-' || marker === '+') {
        if (marker === '+') {
          if (current.correct !== -1)
            throw new ContentError(file, 'each quiz question has exactly one correct answer ("+")', n);
          current.correct = current.options.length;
        }
        current.options.push(text);
      } else if (marker === '=') {
        current.explanation = current.explanation ? `${current.explanation} ${text}` : text;
      } else {
        throw new ContentError(file, `invalid quiz line: "${l}"`, n);
      }
    });
  }
  for (const q of questions) {
    if (q.options.length < 2 || q.options.length > 5)
      throw new ContentError(file, `quiz question "${q.question}" needs 2 to 5 options`);
    if (q.correct === -1)
      throw new ContentError(file, `quiz question "${q.question}" has no correct answer ("+")`);
    if (!q.explanation) throw new ContentError(file, `quiz question "${q.question}" has no explanation ("=")`);
  }
  if (!questions.length) throw new ContentError(file, 'empty quiz');
  return questions;
}

export function parseFaq(blocks, file) {
  const items = [];
  let current = null;
  for (const block of blocks) {
    if (block.type === 'code') throw new ContentError(file, 'the FAQ does not accept code blocks', block.line);
    for (const line of block.lines) {
      const l = line.trim();
      if (!l) continue;
      if (l.startsWith('Q:')) {
        current = { question: l.slice(2).trim(), answer: '' };
        items.push(current);
        continue;
      }
      if (!current) throw new ContentError(file, 'the FAQ must start with a "Q: question" line', block.line);
      const text = l.startsWith('A:') ? l.slice(2).trim() : l;
      current.answer = current.answer ? `${current.answer} ${text}` : text;
    }
  }
  for (const it of items)
    if (!it.question || !it.answer) throw new ContentError(file, 'FAQ with an empty question or answer');
  if (!items.length) throw new ContentError(file, 'empty FAQ');
  return items;
}
