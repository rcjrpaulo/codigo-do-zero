// Utilitário de desenvolvimento: tira uma captura de tela de uma página do site servido em localhost:8106.
// uso: node scripts/foto.mjs <caminho> <arquivo.png> <largura> <altura> [full] [rodar]
// variáveis: ESCURO=1 (tema escuro), ALVO=<seletor> (rola até o elemento), BASE_URL, PERFIL_CHROME
import puppeteer from 'puppeteer-core';
const [caminho, arquivo, w, h, full, acao] = process.argv.slice(2);
const browser = await puppeteer.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
  userDataDir: process.env.PERFIL_CHROME || new URL('../.chrome-teste', import.meta.url).pathname,
  args: ['--disable-gpu'],
});
const page = await browser.newPage();
await page.setViewport({
  width: Number(w),
  height: Number(h),
  deviceScaleFactor: 1,
  isMobile: Number(w) < 600,
  hasTouch: Number(w) < 600,
});
await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: process.env.ESCURO ? 'dark' : 'light' }]);
page.on('console', m => {
  if (['error', 'warning'].includes(m.type())) console.log('CONSOLE', m.type(), m.text());
});
page.on('pageerror', e => console.log('PAGEERROR', e.message));
page.on('requestfailed', r => console.log('FALHOU', r.url(), r.failure()?.errorText));
await page.goto((process.env.BASE_URL || 'http://localhost:8106/codigo-do-zero') + caminho, {
  waitUntil: 'networkidle0',
});
if (acao === 'rodar') {
  await page.click('.lab .botao-rodar');
  await page.waitForFunction(
    () =>
      document.querySelector('.lab .lab-saida:not([data-estatica]) pre.saida')?.textContent.length > 0 ||
      document.querySelector('.saida-aviso'),
    { timeout: 60000 }
  );
  console.log('SAIDA:', await page.$eval('.lab .lab-saida:not([data-estatica])', e => e.innerText));
}
if (process.env.ALVO)
  await page.evaluate(
    sel => document.querySelector(sel)?.scrollIntoView({ block: 'start', behavior: 'instant' }),
    process.env.ALVO
  );
await new Promise(r => setTimeout(r, 300));
await page.screenshot({ path: arquivo, fullPage: full === 'full' });
const larguraDoc = await page.evaluate(() => document.documentElement.scrollWidth);
console.log('scrollWidth', larguraDoc, 'viewport', w);
await browser.close();
