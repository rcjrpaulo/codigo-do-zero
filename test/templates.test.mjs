// Parts of the generator that today's site hardly uses, but that must stay right: images and static outputs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { inflateSync } from 'node:zlib';
import { createCanvas, text, toPng, icon, ogImage } from '../scripts/lib/png.mjs';
import { createTemplates, exampleKey } from '../scripts/lib/templates.mjs';
import { validateConfig } from '../scripts/lib/config.mjs';

const BLACK = [0, 0, 0];
/** Draws at scale 1 and returns the lines of the canvas with "#" on the lit points. */
function drawing(str, width = 5) {
  const t = createCanvas(width, 12);
  const used = text(t, str, 0, 3, 1, BLACK);
  return {
    used,
    lines: Array.from({ length: 12 }, (_, y) =>
      Array.from({ length: width }, (__, x) => (t.data[(y * width + x) * 3] === 0 ? '#' : '.')).join('')
    ),
  };
}

test('pixel font: letter, accent above, cedilla below and unknown character left blank', () => {
  assert.deepEqual(drawing('t').lines.slice(3, 10), ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..']);
  assert.deepEqual(drawing('Á').lines.slice(0, 2), ['...#.', '..#..']);
  assert.deepEqual(drawing('Ç').lines.slice(10, 12), ['..#..', '.#...']);
  assert.ok(drawing('漢').lines.every(l => l === '.....'));
  assert.equal(drawing('AB', 11).used, 11);
});

test('PNG: signature, size and pixels match after decompressing', () => {
  const t = createCanvas(2, 1, [1, 2, 3]);
  const png = toPng(t);
  assert.equal(png.subarray(1, 4).toString(), 'PNG');
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [2, 1]);
  const size = png.readUInt32BE(33);
  assert.equal(png.subarray(37, 41).toString(), 'IDAT');
  assert.deepEqual([...inflateSync(png.subarray(41, 41 + size))], [0, 1, 2, 3, 1, 2, 3]);
  assert.equal(icon(32).readUInt32BE(16), 32);
  assert.deepEqual([ogImage('A', 'B', 'C').readUInt32BE(16), ogImage('A', 'B', 'C').readUInt32BE(20)], [1200, 630]);
});

test('static output: without a result it shows nothing; an error without a line and hints keeps only the explanation', () => {
  const config = validateConfig({ baseUrl: 'https://a.example', basePath: '' });
  const m = createTemplates({ config, version: 'x', outputs: new Map(), publishedErrors: new Set() });
  assert.equal(m.staticOutput(undefined), '');
  const html = m.staticOutput({ error: { type: 'AssertionError', message: '', line: null, text: '<b>' } });
  assert.match(html, /<pre class="output output-error">&lt;b&gt;<\/pre>/);
  assert.ok(!/<ul>|error-line|Entenda o/.test(html), html);
  assert.equal(exampleKey('x'), 'x\u0000');
});
