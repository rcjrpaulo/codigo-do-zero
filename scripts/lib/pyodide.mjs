// The Pyodide files that go to the site, copied unchanged from the npm package.
import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { ROOT } from './content.mjs';

const PYODIDE_FILES = ['pyodide.mjs', 'pyodide.asm.mjs', 'pyodide.asm.wasm', 'python_stdlib.zip', 'pyodide-lock.json'];
const SOURCE = join(ROOT, 'node_modules', 'pyodide');

/** Exact version from package.json: it goes into the address of the files and into the text of the pages. */
export function readPyodideVersion() {
  const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));
  const version = pkg.dependencies.pyodide;
  if (!/^\d+\.\d+\.\d+$/.test(version))
    throw new Error('The pyodide version in package.json must be exact (without ^ or ~).');
  return version;
}

/** How much the student downloads on the first run, in MB, with a compressing server (the .zip is already compressed). */
export function compressedSizeMB() {
  const bytes = PYODIDE_FILES.map(f => {
    const content = readFileSync(join(SOURCE, f));
    return f.endsWith('.zip') ? content.length : gzipSync(content, { level: 6 }).length;
  });
  return String(Math.ceil(bytes.reduce((a, b) => a + b, 0) / 1e6));
}

export function copyPyodide(target, version) {
  mkdirSync(target, { recursive: true });
  for (const f of PYODIDE_FILES) cpSync(join(SOURCE, f), join(target, f));
  writeFileSync(
    join(target, 'LICENCA.txt'),
    `Pyodide ${version}\nhttps://github.com/pyodide/pyodide\nLicença: Mozilla Public License 2.0 (https://www.mozilla.org/MPL/2.0/)\nInclui o CPython (licença PSF: https://docs.python.org/3/license.html).\nArquivos copiados sem alteração do pacote npm "pyodide".\n`
  );
}
