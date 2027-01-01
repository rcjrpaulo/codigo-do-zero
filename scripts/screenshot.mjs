// Development utility: takes a screenshot of a page of the site served at localhost:8106.
// usage: node scripts/screenshot.mjs <path> <file.png> <width> <height> [full] [run]
// variables: DARK=1 (dark theme), TARGET=<selector> (scrolls to the element), BASE_URL, CHROME_PROFILE
import puppeteer from 'puppeteer-core';
const [path, file, w, h, full, action] = process.argv.slice(2);
const browser = await puppeteer.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
  userDataDir: process.env.CHROME_PROFILE || new URL('../.chrome-test', import.meta.url).pathname,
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
await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: process.env.DARK ? 'dark' : 'light' }]);
page.on('console', m => {
  if (['error', 'warning'].includes(m.type())) console.log('CONSOLE', m.type(), m.text());
});
page.on('pageerror', e => console.log('PAGEERROR', e.message));
page.on('requestfailed', r => console.log('FAILED', r.url(), r.failure()?.errorText));
await page.goto((process.env.BASE_URL || 'http://localhost:8106/codigo-do-zero') + path, {
  waitUntil: 'networkidle0',
});
if (action === 'run') {
  await page.click('.lab .button-run');
  await page.waitForFunction(
    () =>
      document.querySelector('.lab .lab-output:not([data-static]) pre.output')?.textContent.length > 0 ||
      document.querySelector('.output-notice'),
    { timeout: 60000 }
  );
  console.log('OUTPUT:', await page.$eval('.lab .lab-output:not([data-static])', e => e.innerText));
}
if (process.env.TARGET)
  await page.evaluate(
    sel => document.querySelector(sel)?.scrollIntoView({ block: 'start', behavior: 'instant' }),
    process.env.TARGET
  );
await new Promise(r => setTimeout(r, 300));
await page.screenshot({ path: file, fullPage: full === 'full' });
const docWidth = await page.evaluate(() => document.documentElement.scrollWidth);
console.log('scrollWidth', docWidth, 'viewport', w);
await browser.close();
