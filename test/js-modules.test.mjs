// The page with an editor tells the browser about all of its modules; missing one makes it open slower without raising an error.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from '../scripts/lib/content.mjs';
import { modulesOf } from '../scripts/lib/js-modules.mjs';

test('modulesOf follows chained imports, including the ones of other folders, without repeating', () => {
  const modules = modulesOf('lab.js');
  assert.deepEqual([...modules].sort(), [
    'core/grading.js',
    'core/progress.js',
    'core/python-errors.js',
    'dom.js',
    'editor.js',
    'lab.js',
    'lab/exercise.js',
    'lab/output.js',
    'lab/workbench.js',
    'runner.js',
    'storage-migration.js',
    'storage.js',
  ]);
  for (const m of modules) assert.ok(existsSync(join(ROOT, 'src', 'js', m)), m);
  assert.deepEqual(modulesOf('dom.js'), ['dom.js']);
});
