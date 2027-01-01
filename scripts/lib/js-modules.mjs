// Who imports whom in src/js/, so that the page can tell the browser about all the modules at once.
import { readFileSync } from 'node:fs';
import { posix, join } from 'node:path';
import { ROOT } from './content.mjs';

const RE_IMPORT = /^(?:import|export)\s[^;]*?from\s+'(\.[^']+)'/gm;

/** The module and everything it imports, directly or indirectly (paths relative to src/js/). */
export function modulesOf(input) {
  const seen = new Set([input]);
  for (const name of seen) {
    const code = readFileSync(join(ROOT, 'src', 'js', name), 'utf8');
    for (const [, target] of code.matchAll(RE_IMPORT)) seen.add(posix.join(posix.dirname(name), target));
  }
  return [...seen];
}
