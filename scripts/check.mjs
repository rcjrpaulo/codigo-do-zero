#!/usr/bin/env node
// npm run check  ->  confere o site gerado em dist/ sem precisar de servidor:
// links internos e âncoras, recursos externos, CSP, metadados de SEO, JSON-LD, sitemap e segurança básica do HTML.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { lerConfig } from './lib/config.mjs';

const RAIZ = fileURLToPath(new URL('../', import.meta.url));
const config = lerConfig(process.env.SITE_CONFIG || join(RAIZ, 'site.config.json'));
const DIST = join(RAIZ, process.env.SAIDA || 'dist');
const base = config.basePath;
const erros = [];
const erro = (pagina, msg) => erros.push(`${pagina}: ${msg}`);

if (!existsSync(DIST)) {
  console.error('dist/ não existe. Rode "npm run build" antes.');
  process.exit(1);
}

function listar(pasta, prefixo = '') {
  return readdirSync(pasta).flatMap(nome => {
    const c = join(pasta, nome);
    return statSync(c).isDirectory() ? listar(c, `${prefixo}${nome}/`) : [`${prefixo}${nome}`];
  });
}
const arquivos = new Set(listar(DIST));
const paginas = [...arquivos].filter(f => f.endsWith('.html') && !f.startsWith('assets/'));
const html = new Map(paginas.map(f => [f, readFileSync(join(DIST, f), 'utf8')]));
const ids = new Map([...html].map(([f, h]) => [f, new Set([...h.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]))]));

/** Converte uma URL interna (com basePath) no arquivo de dist/ correspondente. */
function arquivoDe(caminho) {
  let rel = caminho.slice(base.length).replace(/^\//, '');
  if (rel === '' || rel.endsWith('/')) rel += 'index.html';
  if (arquivos.has(rel)) return rel;
  if (arquivos.has(`${rel}/index.html`)) return `${rel}/index.html`;
  return null;
}
const decodificar = s =>
  s
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');

let links = 0;
let externos = 0;
const titulos = new Map();
const descricoes = new Map();

function conferirCanonica(pagina, h) {
  if (/<meta name="robots" content="noindex">/.test(h)) return;
  const canonica = /<link rel="canonical" href="([^"]+)">/.exec(h)?.[1];
  const esperada = `${config.baseUrl}/${pagina.replace(/index\.html$/, '')}`;
  if (canonica !== esperada) erro(pagina, `canonical "${canonica}" diferente de "${esperada}"`);
}

function conferirReferrer(pagina, h) {
  if (!h.includes('<meta name="referrer" content="strict-origin-when-cross-origin">'))
    erro(pagina, 'falta meta referrer');
}

function conferirMetadados(pagina, h) {
  if (!/^<!doctype html>\s*<html lang="pt-BR"/i.test(h)) erro(pagina, 'falta <!doctype html><html lang="pt-BR">');
  const titulo = /<title>([^<]+)<\/title>/.exec(h)?.[1];
  const descricao = /<meta name="description" content="([^"]+)">/.exec(h)?.[1];
  if (!titulo) erro(pagina, 'sem <title>');
  if (!descricao) erro(pagina, 'sem meta description');
  if (titulo && titulos.has(titulo)) erro(pagina, `título repetido (também em ${titulos.get(titulo)})`);
  if (descricao && descricoes.has(descricao))
    erro(pagina, `descrição repetida (também em ${descricoes.get(descricao)})`);
  titulos.set(titulo, pagina);
  descricoes.set(descricao, pagina);
  conferirCanonica(pagina, h);
  for (const meta of ['og:title', 'og:description', 'og:image', 'og:url', 'twitter:card']) {
    if (!new RegExp(`<meta (?:property|name)="${meta}" content="[^"]+">`).test(h)) erro(pagina, `falta ${meta}`);
  }
  if (!h.includes('<meta name="viewport"')) erro(pagina, 'falta viewport');
  conferirReferrer(pagina, h);
  if ((h.match(/<h1[\s>]/g) || []).length !== 1) erro(pagina, 'precisa ter exatamente um <h1>');
}

function conferirCsp(pagina, h) {
  const csp = /<meta http-equiv="Content-Security-Policy" content="([^"]+)">/.exec(h)?.[1];
  if (!csp) {
    erro(pagina, 'sem Content-Security-Policy');
    return;
  }
  const c = decodificar(csp);
  const diretiva = nome =>
    c
      .split(';')
      .map(d => d.trim())
      .find(d => d.startsWith(`${nome} `)) || '';
  for (const exigida of ["default-src 'self'", "object-src 'none'", "base-uri 'self'", "form-action 'self'"])
    if (!c.includes(exigida)) erro(pagina, `CSP sem ${exigida}`);
  const script = diretiva('script-src');
  if (/'unsafe-inline'|'unsafe-eval'|\sdata:|\sblob:|\*(\s|$)/.test(script.replace("'wasm-unsafe-eval'", '')))
    erro(pagina, `script-src permissivo demais: ${script}`);
  const usaPython = /data-lab="/.test(h);
  if (script.includes("'wasm-unsafe-eval'") !== usaPython)
    erro(pagina, `'wasm-unsafe-eval' ${usaPython ? 'faltando em página com Python' : 'presente em página sem Python'}`);
  if (!config.temConsentimento && /https?:/.test(c))
    erro(pagina, 'CSP libera domínio externo sem AdSense/GA4 configurado');
  if (!config.temAnuncios && diretiva('style-src').includes("'unsafe-inline'"))
    erro(pagina, "style-src com 'unsafe-inline'");
}

function conferirSeguranca(pagina, h) {
  for (const m of h.matchAll(/<script\b([^>]*)>/g)) {
    const attrs = m[1];
    if (/\ssrc=/.test(attrs)) continue;
    if (!/type="application\/(ld\+)?json"/.test(attrs)) erro(pagina, `script em linha não permitido: <script${attrs}>`);
  }
  if (/\sstyle="/.test(h)) erro(pagina, 'atributo style em linha (a CSP bloqueia)');
  if (/<style[\s>]/.test(h)) erro(pagina, '<style> em linha (a CSP bloqueia)');
  if (/<[a-z][^>]*\son[a-z]+="/i.test(h)) erro(pagina, 'manipulador de evento em linha (onclick etc.)');
  if (/(href|src)="\s*(javascript|data|vbscript):/i.test(h)) erro(pagina, 'URL com esquema perigoso');
  for (const m of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      JSON.parse(m[1]);
    } catch {
      erro(pagina, 'JSON-LD inválido');
    }
  }
}

function conferirEnderecoExterno(pagina, tag, attrs, url) {
  if (tag !== 'a') {
    if (!(tag === 'link' && /rel="canonical"/.test(attrs))) erro(pagina, `recurso externo em <${tag}>: ${url}`);
    return;
  }
  externos += 1;
  if (!/rel="[^"]*noopener[^"]*noreferrer[^"]*"/.test(attrs))
    erro(pagina, `link externo sem rel="noopener noreferrer": ${url}`);
  if (!url.startsWith('https://')) erro(pagina, `link externo sem https: ${url}`);
}

function conferirEnderecoInterno(pagina, url) {
  if (!url.startsWith(`${base}/`)) {
    erro(pagina, `link interno fora do basePath: ${url}`);
    return;
  }
  links += 1;
  const [semHash, hash] = url.split('#');
  const destino = arquivoDe(semHash.split('?')[0]);
  if (!destino) erro(pagina, `link quebrado: ${url}`);
  else if (hash && destino.endsWith('.html') && !ids.get(destino)?.has(hash))
    erro(pagina, `âncora inexistente em ${destino}: #${hash}`);
}

function conferirEnderecos(pagina, h) {
  for (const [, tag, attrs] of h.matchAll(/<(a|link|script|img|source|iframe|form)\b([^>]*)>/g)) {
    const alvo = /\s(?:href|src|action)="([^"]*)"/.exec(attrs)?.[1];
    if (alvo === undefined) continue;
    const url = decodificar(alvo);
    if (url.startsWith('mailto:')) continue;
    if (/^https?:\/\//.test(url)) conferirEnderecoExterno(pagina, tag, attrs, url);
    else if (!url.startsWith('#')) conferirEnderecoInterno(pagina, url);
    else if (url.length > 1 && !ids.get(pagina).has(url.slice(1))) erro(pagina, `âncora sem destino: ${url}`);
  }
}

for (const [pagina, h] of html) {
  conferirMetadados(pagina, h);
  conferirCsp(pagina, h);
  conferirSeguranca(pagina, h);
  conferirEnderecos(pagina, h);
}

// ----- arquivos obrigatórios -----
for (const f of [
  'index.html',
  '404.html',
  'sitemap.xml',
  'robots.txt',
  'manifest.webmanifest',
  'favicon.svg',
  'favicon.ico',
  'og.png',
  '_headers',
  'sobre/index.html',
  'contato/index.html',
  'privacidade/index.html',
  'termos/index.html',
]) {
  if (!arquivos.has(f)) erro(f, 'arquivo obrigatório ausente');
}
const sitemap = readFileSync(join(DIST, 'sitemap.xml'), 'utf8');
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
for (const loc of locs) {
  if (!loc.startsWith(config.baseUrl)) {
    erro('sitemap.xml', `URL fora do baseUrl: ${loc}`);
    continue;
  }
  if (!arquivoDe(base + loc.slice(config.baseUrl.length))) erro('sitemap.xml', `URL sem página: ${loc}`);
}
const manifest = JSON.parse(readFileSync(join(DIST, 'manifest.webmanifest'), 'utf8'));
for (const icone of manifest.icons)
  if (!arquivoDe(icone.src)) erro('manifest.webmanifest', `ícone ausente: ${icone.src}`);
if (manifest.start_url !== `${base}/`) erro('manifest.webmanifest', 'start_url fora do basePath');
if ([...arquivos].some(f => /(^|\/)(sw|service-worker)\.js$/.test(f)))
  erro('dist', 'há um service worker no site (não deveria)');
if (!!config.emailContato !== arquivos.has('.well-known/security.txt'))
  erro('.well-known/security.txt', 'deve existir se, e somente se, emailContato estiver preenchido');

// ----- nenhum script do site usa APIs perigosas -----
for (const f of [...arquivos].filter(x => /^assets\/v-[^/]+\/js\/.*\.js$/.test(x))) {
  const js = readFileSync(join(DIST, f), 'utf8');
  if (
    /\.innerHTML\s*=|\.outerHTML\s*=|insertAdjacentHTML|document\.write|\beval\(|new Function\(|localStorage\.clear\(/.test(
      js
    )
  )
    erro(f, 'uso de innerHTML/eval/document.write/localStorage.clear');
  if (/serviceWorker\.register/.test(js)) erro(f, 'registro de service worker');
  if (/\b(prompt|alert|confirm)\(/.test(js)) erro(f, 'uso de prompt/alert/confirm');
}

console.log(
  `Conferidas ${paginas.length} páginas, ${links} links internos, ${externos} links externos, ${locs.length} URLs no sitemap.`
);
if (erros.length) {
  console.error(`\n${erros.length} problema(s):`);
  for (const e of erros.slice(0, 80)) console.error(`- ${e}`);
  process.exit(1);
}
console.log('Tudo certo: nenhum link quebrado e todas as páginas com CSP e metadados.');
