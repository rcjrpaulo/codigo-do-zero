#!/usr/bin/env node
// Servidor estático de teste: serve dist/ DEBAIXO do basePath e aplica os cabeçalhos de dist/_headers
// (assim a CSP também é testada como cabeçalho, inclusive para o Web Worker do Python).
// Uso: npm run servir            (porta 8106)
//      node scripts/servir.mjs --porta 8106 --pasta dist
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync, createReadStream } from 'node:fs';
import { join, extname, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const TIPOS = {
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

function lerHeaders(pasta) {
  const arquivo = join(pasta, '_headers');
  const regras = [];
  if (!existsSync(arquivo)) return regras;
  let atual = null;
  for (const linha of readFileSync(arquivo, 'utf8').split('\n')) {
    if (!linha.trim()) continue;
    if (!/^\s/.test(linha)) {
      atual = { padrao: linha.trim(), cabecalhos: [] };
      regras.push(atual);
      continue;
    }
    const i = linha.indexOf(':');
    if (atual && i > 0) atual.cabecalhos.push([linha.slice(0, i).trim(), linha.slice(i + 1).trim()]);
  }
  return regras;
}

/** @returns {Promise<{servidor: import('node:http').Server, url: string}>} */
export function servir({ pasta, basePath = '', porta = 8106 }) {
  const raiz = normalize(pasta);
  const regras = lerHeaders(raiz);
  const servidor = createServer((req, res) => {
    const caminho = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    for (const regra of regras) {
      const prefixo = regra.padrao.replace(/\*$/, '');
      if (caminho.startsWith(prefixo)) for (const [nome, valor] of regra.cabecalhos) res.setHeader(nome, valor);
    }
    const responder404 = () => {
      const pagina = join(raiz, '404.html');
      res.writeHead(404, { 'Content-Type': TIPOS['.html'] });
      res.end(existsSync(pagina) ? readFileSync(pagina) : 'Não encontrado');
    };
    if (basePath && caminho !== basePath && !caminho.startsWith(`${basePath}/`)) {
      responder404();
      return;
    }
    let relativo = caminho.slice(basePath.length) || '/';
    if (relativo.endsWith('/')) relativo += 'index.html';
    const arquivo = normalize(join(raiz, relativo));
    if (arquivo !== raiz && !arquivo.startsWith(raiz + sep)) {
      responder404();
      return;
    }
    if (!existsSync(arquivo)) {
      responder404();
      return;
    }
    if (statSync(arquivo).isDirectory()) {
      res.writeHead(301, { Location: `${caminho}/` });
      res.end();
      return;
    }
    res.writeHead(200, { 'Content-Type': TIPOS[extname(arquivo)] || 'application/octet-stream' });
    createReadStream(arquivo).pipe(res);
  });
  return new Promise((resolve, reject) => {
    servidor.once('error', reject);
    servidor.listen(porta, '127.0.0.1', () => resolve({ servidor, url: `http://localhost:${porta}${basePath}` }));
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const arg = (nome, padrao) => {
    const i = process.argv.indexOf(`--${nome}`);
    return i > -1 ? process.argv[i + 1] : padrao;
  };
  const raizProjeto = fileURLToPath(new URL('../', import.meta.url));
  const config = JSON.parse(readFileSync(join(raizProjeto, 'site.config.json'), 'utf8'));
  const { url } = await servir({
    pasta: join(raizProjeto, arg('pasta', 'dist')),
    basePath: (config.basePath || '').replace(/\/+$/, ''),
    porta: Number(arg('porta', 8106)),
  });
  console.log(`Servindo em ${url}/  (Ctrl+C para parar)`);
}
