// Version that goes into the address of the browser files (assets/v-<version>/).
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

function listFiles(dir, prefix = '') {
  return readdirSync(dir)
    .sort()
    .flatMap(name => {
      const c = join(dir, name);
      return statSync(c).isDirectory() ? listFiles(c, `${prefix}${name}/`) : [`${prefix}${name}`];
    });
}

/**
 * Digest of the names and contents of the files in the folders, plus the data that the build embeds in them.
 * When something changes, the address changes: the browser cache never delivers an old file.
 */
export function filesVersion(root, dirs, data = []) {
  const hash = createHash('sha256');
  for (const dir of dirs)
    for (const f of listFiles(join(root, dir))) hash.update(f).update(readFileSync(join(root, dir, f)));
  for (const d of data) hash.update(JSON.stringify(d));
  return hash.digest('hex').slice(0, 10);
}
