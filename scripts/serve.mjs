#!/usr/bin/env node
// Static test server: serves dist/ UNDER the basePath and applies the headers of dist/_headers
// (so the CSP is also tested as a header, including for the Python Web Worker).
// Usage: npm run serve            (port 8106)
//        node scripts/serve.mjs --port 8106 --dir dist
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync, createReadStream } from 'node:fs';
import { join, extname, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.wasm': 'application/wasm',
  '.zip': 'application/zip',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.py': 'text/x-python; charset=utf-8',
};

function readHeaders(dir) {
  const file = join(dir, '_headers');
  const rules = [];
  if (!existsSync(file)) return rules;
  let current = null;
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    if (!line.trim()) continue;
    if (!/^\s/.test(line)) {
      current = { pattern: line.trim(), headers: [] };
      rules.push(current);
      continue;
    }
    const i = line.indexOf(':');
    if (current && i > 0) current.headers.push([line.slice(0, i).trim(), line.slice(i + 1).trim()]);
  }
  return rules;
}

/** @returns {Promise<{servidor: import('node:http').Server, url: string}>} */
export function serve({ dir, basePath = '', port = 8106 }) {
  const root = normalize(dir);
  const rules = readHeaders(root);
  const server = createServer((req, res) => {
    const path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    for (const rule of rules) {
      const prefix = rule.pattern.replace(/\*$/, '');
      if (path.startsWith(prefix)) for (const [name, value] of rule.headers) res.setHeader(name, value);
    }
    const respond404 = () => {
      const page = join(root, '404.html');
      res.writeHead(404, { 'Content-Type': MIME_TYPES['.html'] });
      res.end(existsSync(page) ? readFileSync(page) : 'Not found');
    };
    if (basePath && path !== basePath && !path.startsWith(`${basePath}/`)) {
      respond404();
      return;
    }
    let relative = path.slice(basePath.length) || '/';
    if (relative.endsWith('/')) relative += 'index.html';
    const file = normalize(join(root, relative));
    if (file !== root && !file.startsWith(root + sep)) {
      respond404();
      return;
    }
    if (!existsSync(file)) {
      respond404();
      return;
    }
    if (statSync(file).isDirectory()) {
      res.writeHead(301, { Location: `${path}/` });
      res.end();
      return;
    }
    res.writeHead(200, { 'Content-Type': MIME_TYPES[extname(file)] || 'application/octet-stream' });
    createReadStream(file).pipe(res);
  });
  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () => resolve({ server, url: `http://localhost:${port}${basePath}` }));
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const arg = (name, fallback) => {
    const i = process.argv.indexOf(`--${name}`);
    return i > -1 ? process.argv[i + 1] : fallback;
  };
  const projectRoot = fileURLToPath(new URL('../', import.meta.url));
  const config = JSON.parse(readFileSync(join(projectRoot, 'site.config.json'), 'utf8'));
  const { url } = await serve({
    dir: join(projectRoot, arg('dir', 'dist')),
    basePath: (config.basePath || '').replace(/\/+$/, ''),
    port: Number(arg('port', 8106)),
  });
  console.log(`Serving at ${url}/  (Ctrl+C to stop)`);
}
