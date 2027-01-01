// The whole site: storage, narrow phone, support files and no request to the outside.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, FAST, check, step, textOf } from './support.mjs';

export async function checkWholeSite({ page, root, config, log }) {
  await step('no service worker registered and every key of the site uses the cdz: prefix', async () => {
    const d = await page.evaluate(async () => ({
      sw: 'serviceWorker' in navigator ? (await navigator.serviceWorker.getRegistrations()).length : 0,
      keys: Object.keys(localStorage),
      session: Object.keys(sessionStorage),
      cookies: document.cookie,
      databaseNames: indexedDB.databases ? (await indexedDB.databases()).map(b => b.name) : [],
    }));
    check(d.sw === 0, 'there is a registered service worker');
    check(d.keys.length > 0 && d.keys.every(k => k.startsWith('cdz:')), `keys: ${d.keys}`);
    check(d.session.length === 0 && d.cookies === '', `sessionStorage/cookies in use: ${d.session} / ${d.cookies}`);
    check(d.databaseNames.length === 0, `IndexedDB in use: ${d.databaseNames}`);
  });

  const sitemap = readFileSync(join(ROOT, 'dist', 'sitemap.xml'), 'utf8');
  const all = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1].replace(config.baseUrl, root));
  const sample = FAST ? all.filter((_, i) => i % 12 === 0) : all;

  await step(`narrow phone (320 px): no page scrolls sideways (${sample.length} pages)`, async () => {
    await page.setViewport({ width: 320, height: 640, isMobile: true, hasTouch: true });
    const wide = [];
    for (const u of [...sample, `${root}/certificado/`, `${root}/progresso/`, `${root}/pagina-que-nao-existe/`]) {
      await page.goto(u, { waitUntil: 'load' });
      const w = await page.evaluate(() => document.documentElement.scrollWidth);
      if (w > 320) wide.push(`${u.replace(root, '')} (${w}px)`);
    }
    await page.setViewport({ width: 1280, height: 900 });
    check(wide.length === 0, `pages with horizontal scrolling:\n${wide.join('\n')}`);
  });

  await step('404 page and support files respond as expected', async () => {
    const r404 = await page.goto(`${root}/pagina-que-nao-existe/`, { waitUntil: 'load' });
    check(
      r404.status() === 404 && /não encontrada|não existe/i.test(await textOf(page, 'main')),
      'unexpected 404 page'
    );
    await page.goto(`${root}/`, { waitUntil: 'load' });
    for (const file of [
      'robots.txt',
      'sitemap.xml',
      'manifest.webmanifest',
      'favicon.svg',
      'favicon.ico',
      'og.png',
      'icone-192.png',
    ]) {
      const status = await page.evaluate(async u => (await fetch(u)).status, `${root}/${file}`);
      check(status === 200, `${file}: ${status}`);
    }
  });

  await step(
    `NO request left the origin and no CSP violation in the whole scenario (${log.all.length}+ requests seen)`,
    async () => {
      await page.goto(`${root}/`, { waitUntil: 'networkidle0' });
      const csp = await page.evaluate(() => window.__csp);
      check(log.external.length === 0, `requests outside the origin:\n${[...new Set(log.external)].join('\n')}`);
      check(csp.length === 0, `CSP violations: ${csp}`);
      check(log.console.length === 0, `console errors:\n${[...new Set(log.console)].join('\n')}`);
    }
  );
}
