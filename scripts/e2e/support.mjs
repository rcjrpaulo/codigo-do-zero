// What the e2e steps use: folders, recording of results, a watched page and student actions.
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { serve } from '../serve.mjs';

export const ROOT = fileURLToPath(new URL('../../', import.meta.url));
export const TMP = join(ROOT, 'test', '.tmp', 'e2e');
export const DOWNLOADS = join(TMP, 'downloads');
export const FAST = !!process.env.E2E_FAST;
const PORT = Number(process.env.PORT || 8106);

/** The free interpreter, on its own page. */
export const FREE = '.lab[data-lab="free"]';

export const results = [];
export const wait = ms => new Promise(r => setTimeout(r, ms));

export function check(condition, message) {
  if (!condition) throw new Error(message);
}

export function recordFailure(name, error) {
  results.push({ name, ok: false, error });
  console.log(`  FAILED ${name}\n         ${String(error).split('\n').join('\n         ')}`);
}

/** A step that fails is recorded and the e2e goes on: this way one run shows everything that broke. */
export async function step(name, fn) {
  const start = Date.now();
  try {
    await fn();
    results.push({ name, ok: true });
    console.log(`  ok   ${name} (${((Date.now() - start) / 1000).toFixed(1)}s)`);
  } catch (e) {
    recordFailure(name, e.message);
  }
}

/** Opens a new page with every watcher on. */
async function newPage(browser, origin, log, { blockExternal = false } = {}) {
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 900 });
  await page.setRequestInterception(true);
  page.on('request', req => {
    const url = req.url();
    if (url.startsWith('data:') || url.startsWith('blob:')) {
      req.continue();
      return;
    }
    log.all.push(url);
    if (!url.startsWith(`${origin}/`)) {
      log.external.push(url);
      if (blockExternal) {
        req.abort();
        return;
      }
    }
    req.continue();
  });
  page.on('console', m => {
    const text = m.text();
    if (m.type() === 'error' || /Content Security Policy|Refused to/i.test(text)) {
      if (blockExternal && /net::ERR_FAILED|Failed to load resource/.test(text)) return; // external request aborted on purpose
      if (/pagina-que-nao-existe/.test(m.location()?.url || '')) return; // 404 requested on purpose by the test
      log.console.push(text);
    }
  });
  page.on('pageerror', e => log.console.push(`pageerror: ${e.message}`));
  page.on('dialog', async d => {
    log.console.push(`browser dialog (${d.type()}): ${d.message()}`);
    await d.dismiss();
  });
  await page.evaluateOnNewDocument(() => {
    window.__csp = [];
    document.addEventListener('securitypolicyviolation', e =>
      window.__csp.push(`${e.violatedDirective} ${e.blockedURI}`)
    );
  });
  return page;
}

/** Serves `dir` under the basePath, opens a watched page, hands it to `steps` and closes everything at the end. */
export async function withOpenSite(browser, { dir, config, blockExternal }, steps) {
  const base = config.basePath;
  const { server, url: root } = await serve({ dir: join(ROOT, dir), basePath: base, port: PORT });
  const log = { all: [], external: [], console: [] };
  try {
    const page = await newPage(browser, `http://localhost:${PORT}`, log, { blockExternal });
    await steps({ page, root, base, config, log });
    await page.close();
  } finally {
    server.closeAllConnections();
    await new Promise(r => server.close(r));
  }
}

export async function setCode(page, selector, code) {
  await page.$eval(
    `${selector} .editor-text`,
    (area, c) => {
      area.value = c;
      area.dispatchEvent(new Event('input', { bubbles: true }));
    },
    code
  );
}
export async function setInputs(page, selector, text) {
  await page.$eval(
    `${selector} .inputs-text`,
    (area, c) => {
      area.value = c;
    },
    text
  );
}
export async function click(page, selector) {
  await page.$eval(selector, e => {
    e.scrollIntoView({ block: 'center', behavior: 'instant' });
  });
  await page.click(selector);
}
/** Waits for the end of a run (the Run button becomes enabled again). */
export async function waitForEnd(page, selector, time = 60000) {
  await page.waitForFunction(
    s => {
      const lab = document.querySelector(s);
      return lab && !lab.classList.contains('lab-running');
    },
    { timeout: time },
    selector
  );
}
export const textOf = (page, selector) => page.$eval(selector, e => e.textContent);
export const saved = page => page.evaluate(() => JSON.parse(localStorage.getItem('cdz:progress') || 'null'));
