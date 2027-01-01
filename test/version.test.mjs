import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { filesVersion } from '../scripts/lib/version.mjs';
import { TMP } from './support/mini-site.mjs';

const ROOT = join(TMP, 'version');

test('files version: changes with content, name or data, and repeats when nothing changed', () => {
  rmSync(ROOT, { recursive: true, force: true });
  mkdirSync(join(ROOT, 'js', 'core'), { recursive: true });
  const write = (name, text) => writeFileSync(join(ROOT, 'js', name), text);
  const version = (data = [{ course: 1 }]) => filesVersion(ROOT, ['js'], data);
  write('a.js', 'one');
  write('core/b.js', 'two');
  const first = version();
  assert.match(first, /^[0-9a-f]{10}$/);
  assert.equal(version(), first);
  write('core/b.js', 'two!');
  assert.notEqual(version(), first, 'content of a file in a subfolder');
  write('core/b.js', 'two');
  assert.notEqual(version([{ course: 2 }]), first, 'data embedded by the build');
  write('c.js', '');
  assert.notEqual(version(), first, 'a new file, even an empty one');
});
