// Parsing of the glossary, which is a single file without front matter.
import { existsSync, readFileSync } from 'node:fs';
import { ContentError } from '../frontmatter.mjs';
import { splitFences, slugify, blocksText } from '../markdown.mjs';

/** Glossary: each "## Term" opens an entry; the text up to the next "##" is the definition. */
export function parseGlossary(path) {
  const file = 'content/glossary.md';
  if (!existsSync(path)) return [];
  const terms = [];
  let current = null;
  for (const block of splitFences(readFileSync(path, 'utf8'))) {
    if (block.type === 'code') {
      if (!current) throw new ContentError(file, 'code block before the first term', block.line);
      current.blocks.push(block);
      continue;
    }
    let group = null;
    block.lines.forEach((line, k) => {
      const t = /^##\s+(.+?)\s*$/.exec(line);
      if (t) {
        current = { term: t[1], slug: slugify(t[1]), blocks: [] };
        terms.push(current);
        group = null;
        return;
      }
      if (!current) {
        if (line.trim())
          throw new ContentError(file, 'text before the first term (## Term)', block.line + k);
        return;
      }
      if (!group) {
        group = { type: 'lines', lines: [], line: block.line + k };
        current.blocks.push(group);
      }
      group.lines.push(line);
    });
  }
  const seen = new Set();
  for (const t of terms) {
    if (seen.has(t.slug)) throw new ContentError(file, `repeated term: ${t.term}`);
    seen.add(t.slug);
    t.definition = blocksText(t.blocks);
    if (t.definition.length < 30) throw new ContentError(file, `term "${t.term}" has a definition that is too short`);
  }
  return terms.sort((a, b) => a.term.localeCompare(b.term, 'pt-BR'));
}
