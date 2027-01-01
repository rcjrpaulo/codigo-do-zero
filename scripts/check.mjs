#!/usr/bin/env node
// npm run check  ->  checks the site generated in dist/ without needing a server:
// internal links and anchors, external resources, CSP, SEO metadata, JSON-LD, sitemap and basic HTML security.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readConfig } from './lib/config.mjs';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const config = readConfig(process.env.SITE_CONFIG || join(ROOT, 'site.config.json'));
const DIST = join(ROOT, process.env.OUTPUT || 'dist');
const base = config.basePath;
const errors = [];
const error = (page, msg) => errors.push(`${page}: ${msg}`);

if (!existsSync(DIST)) {
  console.error('dist/ does not exist. Run "npm run build" first.');
  process.exit(1);
}

function listFiles(dir, prefix = '') {
  return readdirSync(dir).flatMap(name => {
    const c = join(dir, name);
    return statSync(c).isDirectory() ? listFiles(c, `${prefix}${name}/`) : [`${prefix}${name}`];
  });
}
const files = new Set(listFiles(DIST));
const pages = [...files].filter(f => f.endsWith('.html') && !f.startsWith('assets/'));
const html = new Map(pages.map(f => [f, readFileSync(join(DIST, f), 'utf8')]));
const ids = new Map([...html].map(([f, h]) => [f, new Set([...h.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]))]));

/** Converts an internal URL (with basePath) into the matching file in dist/. */
function fileFor(path) {
  let rel = path.slice(base.length).replace(/^\//, '');
  if (rel === '' || rel.endsWith('/')) rel += 'index.html';
  if (files.has(rel)) return rel;
  if (files.has(`${rel}/index.html`)) return `${rel}/index.html`;
  return null;
}
const decode = s =>
  s
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');

let links = 0;
let external = 0;
const titles = new Map();
const descriptions = new Map();

function checkCanonical(page, h) {
  if (/<meta name="robots" content="noindex">/.test(h)) return;
  const canonical = /<link rel="canonical" href="([^"]+)">/.exec(h)?.[1];
  const expected = `${config.baseUrl}/${page.replace(/index\.html$/, '')}`;
  if (canonical !== expected) error(page, `canonical "${canonical}" different from "${expected}"`);
}

function checkReferrer(page, h) {
  if (!h.includes('<meta name="referrer" content="strict-origin-when-cross-origin">'))
    error(page, 'missing meta referrer');
}

function checkMetadata(page, h) {
  if (!/^<!doctype html>\s*<html lang="pt-BR"/i.test(h)) error(page, 'missing <!doctype html><html lang="pt-BR">');
  const title = /<title>([^<]+)<\/title>/.exec(h)?.[1];
  const description = /<meta name="description" content="([^"]+)">/.exec(h)?.[1];
  if (!title) error(page, 'no <title>');
  if (!description) error(page, 'no meta description');
  if (title && titles.has(title)) error(page, `repeated title (also in ${titles.get(title)})`);
  if (description && descriptions.has(description))
    error(page, `repeated description (also in ${descriptions.get(description)})`);
  titles.set(title, page);
  descriptions.set(description, page);
  checkCanonical(page, h);
  for (const meta of ['og:title', 'og:description', 'og:image', 'og:url', 'twitter:card']) {
    if (!new RegExp(`<meta (?:property|name)="${meta}" content="[^"]+">`).test(h)) error(page, `missing ${meta}`);
  }
  if (!h.includes('<meta name="viewport"')) error(page, 'missing viewport');
  checkReferrer(page, h);
  if ((h.match(/<h1[\s>]/g) || []).length !== 1) error(page, 'must have exactly one <h1>');
}

function checkCsp(page, h) {
  const csp = /<meta http-equiv="Content-Security-Policy" content="([^"]+)">/.exec(h)?.[1];
  if (!csp) {
    error(page, 'no Content-Security-Policy');
    return;
  }
  const c = decode(csp);
  const directive = name =>
    c
      .split(';')
      .map(d => d.trim())
      .find(d => d.startsWith(`${name} `)) || '';
  for (const required of ["default-src 'self'", "object-src 'none'", "base-uri 'self'", "form-action 'self'"])
    if (!c.includes(required)) error(page, `CSP without ${required}`);
  const script = directive('script-src');
  if (/'unsafe-inline'|'unsafe-eval'|\sdata:|\sblob:|\*(\s|$)/.test(script.replace("'wasm-unsafe-eval'", '')))
    error(page, `script-src too permissive: ${script}`);
  const usesPython = /data-lab="/.test(h);
  if (script.includes("'wasm-unsafe-eval'") !== usesPython)
    error(
      page,
      `'wasm-unsafe-eval' ${usesPython ? 'missing on a page with Python' : 'present on a page without Python'}`
    );
  if (!config.hasConsent && /https?:/.test(c))
    error(page, 'CSP allows an external domain without AdSense/GA4 configured');
  if (!config.hasAds && directive('style-src').includes("'unsafe-inline'"))
    error(page, "style-src with 'unsafe-inline'");
}

function checkSecurity(page, h) {
  for (const m of h.matchAll(/<script\b([^>]*)>/g)) {
    const attrs = m[1];
    if (/\ssrc=/.test(attrs)) continue;
    if (!/type="application\/(ld\+)?json"/.test(attrs)) error(page, `inline script not allowed: <script${attrs}>`);
  }
  if (/\sstyle="/.test(h)) error(page, 'inline style attribute (the CSP blocks it)');
  if (/<style[\s>]/.test(h)) error(page, 'inline <style> (the CSP blocks it)');
  if (/<[a-z][^>]*\son[a-z]+="/i.test(h)) error(page, 'inline event handler (onclick etc.)');
  if (/(href|src)="\s*(javascript|data|vbscript):/i.test(h)) error(page, 'URL with a dangerous scheme');
  for (const m of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      JSON.parse(m[1]);
    } catch {
      error(page, 'invalid JSON-LD');
    }
  }
}

function checkExternalUrl(page, tag, attrs, url) {
  if (tag !== 'a') {
    if (!(tag === 'link' && /rel="canonical"/.test(attrs))) error(page, `external resource in <${tag}>: ${url}`);
    return;
  }
  external += 1;
  if (!/rel="[^"]*noopener[^"]*noreferrer[^"]*"/.test(attrs))
    error(page, `external link without rel="noopener noreferrer": ${url}`);
  if (!url.startsWith('https://')) error(page, `external link without https: ${url}`);
}

function checkInternalUrl(page, url) {
  if (!url.startsWith(`${base}/`)) {
    error(page, `internal link outside the basePath: ${url}`);
    return;
  }
  links += 1;
  const [withoutHash, hash] = url.split('#');
  const destination = fileFor(withoutHash.split('?')[0]);
  if (!destination) error(page, `broken link: ${url}`);
  else if (hash && destination.endsWith('.html') && !ids.get(destination)?.has(hash))
    error(page, `anchor does not exist in ${destination}: #${hash}`);
}

function checkUrls(page, h) {
  for (const [, tag, attrs] of h.matchAll(/<(a|link|script|img|source|iframe|form)\b([^>]*)>/g)) {
    const target = /\s(?:href|src|action)="([^"]*)"/.exec(attrs)?.[1];
    if (target === undefined) continue;
    const url = decode(target);
    if (url.startsWith('mailto:')) continue;
    if (/^https?:\/\//.test(url)) checkExternalUrl(page, tag, attrs, url);
    else if (!url.startsWith('#')) checkInternalUrl(page, url);
    else if (url.length > 1 && !ids.get(page).has(url.slice(1))) error(page, `anchor without a target: ${url}`);
  }
}

for (const [page, h] of html) {
  checkMetadata(page, h);
  checkCsp(page, h);
  checkSecurity(page, h);
  checkUrls(page, h);
}

// ----- required files -----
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
  if (!files.has(f)) error(f, 'required file is missing');
}
const sitemap = readFileSync(join(DIST, 'sitemap.xml'), 'utf8');
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
for (const loc of locs) {
  if (!loc.startsWith(config.baseUrl)) {
    error('sitemap.xml', `URL outside the baseUrl: ${loc}`);
    continue;
  }
  if (!fileFor(base + loc.slice(config.baseUrl.length))) error('sitemap.xml', `URL without a page: ${loc}`);
}
const manifest = JSON.parse(readFileSync(join(DIST, 'manifest.webmanifest'), 'utf8'));
for (const icon of manifest.icons) if (!fileFor(icon.src)) error('manifest.webmanifest', `missing icon: ${icon.src}`);
if (manifest.start_url !== `${base}/`) error('manifest.webmanifest', 'start_url outside the basePath');
if ([...files].some(f => /(^|\/)(sw|service-worker)\.js$/.test(f)))
  error('dist', 'there is a service worker in the site (there should not be)');
if (!!config.contactEmail !== files.has('.well-known/security.txt'))
  error('.well-known/security.txt', 'must exist if, and only if, contactEmail is filled in');

// ----- no script of the site uses dangerous APIs -----
for (const f of [...files].filter(x => /^assets\/v-[^/]+\/js\/.*\.js$/.test(x))) {
  const js = readFileSync(join(DIST, f), 'utf8');
  if (
    /\.innerHTML\s*=|\.outerHTML\s*=|insertAdjacentHTML|document\.write|\beval\(|new Function\(|localStorage\.clear\(/.test(
      js
    )
  )
    error(f, 'use of innerHTML/eval/document.write/localStorage.clear');
  if (/serviceWorker\.register/.test(js)) error(f, 'service worker registration');
  if (/\b(prompt|alert|confirm)\(/.test(js)) error(f, 'use of prompt/alert/confirm');
}

console.log(
  `Checked ${pages.length} pages, ${links} internal links, ${external} external links, ${locs.length} URLs in the sitemap.`
);
if (errors.length) {
  console.error(`\n${errors.length} problem(s):`);
  for (const e of errors.slice(0, 80)) console.error(`- ${e}`);
  process.exit(1);
}
console.log('All good: no broken links and every page has CSP and metadata.');
