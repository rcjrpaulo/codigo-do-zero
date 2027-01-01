#!/usr/bin/env node
// npm run e2e  ->  end-to-end test in a real Chrome (headless), against dist/ served under the basePath.
//
// What it proves:
//   - the lesson opens and its text shows up even without JavaScript; Python is only downloaded when the student runs code;
//   - running an example, failing and solving an exercise, progress saved and kept after a reload;
//   - infinite loop: Stop button and time limit, without freezing the tab;
//   - input() through the inputs field; output and errors always as text (no injected HTML);
//   - export, import (including a malicious file), certificate and "erase my data";
//   - NO request leaves the site's own origin with the default configuration, on every page;
//   - with AdSense/GA4 configured (a separate build), nothing from Google loads before consent.
//
// Variables: CHROME (browser path), PORT (default 8106), CHROME_PROFILE (temporary profile folder),
//            E2E_FAST=1 (skips the 15 s time limit test and the sweep over every page).
import { existsSync, mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import puppeteer from 'puppeteer-core';
import { DOWNLOADS, ROOT, TMP, withOpenSite, results } from './e2e/support.mjs';
import { checkLesson } from './e2e/lesson.mjs';
import { checkCertificate } from './e2e/certificate.mjs';
import { checkConsent, buildSiteWithConsent } from './e2e/consent.mjs';
import { checkData } from './e2e/data.mjs';
import { checkExercises } from './e2e/exercises.mjs';
import { checkInterpreter } from './e2e/interpreter.mjs';
import { checkWholeSite } from './e2e/sweep.mjs';
import { readConfig } from './lib/config.mjs';

// A new profile on each run, so the test always starts with nothing saved in the browser.
const PROFILE = join(process.env.CHROME_PROFILE || join(TMP, 'chrome-profile'), `run-${Date.now()}`);
const CHROME =
  process.env.CHROME ||
  [
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ].find(c => existsSync(c));

if (!CHROME) {
  console.error('Chrome not found. Set its path in the CHROME variable.');
  process.exit(1);
}
if (!existsSync(join(ROOT, 'dist', 'index.html'))) {
  console.error('dist/ does not exist. Run "npm run build" first.');
  process.exit(1);
}
rmSync(TMP, { recursive: true, force: true }); // folder created by this very script in previous runs
mkdirSync(DOWNLOADS, { recursive: true });

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  userDataDir: PROFILE,
  args: ['--disable-gpu', '--no-first-run', '--no-default-browser-check', ...(process.env.CI ? ['--no-sandbox'] : [])],
});
const config = readConfig(join(ROOT, 'site.config.json'));
try {
  const cdp = await browser.target().createCDPSession();
  await cdp.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: DOWNLOADS, eventsEnabled: true });

  // The steps of a scenario depend on the previous ones: the progress made in the lesson is the one exported and erased later.
  console.log('\nScenario 1: default configuration (dist/), no ads or analytics');
  await withOpenSite(browser, { dir: 'dist', config }, async scenario => {
    await checkLesson(scenario);
    await checkInterpreter(scenario);
    await checkExercises(scenario);
    await checkData(scenario);
    await checkCertificate(scenario);
    await checkWholeSite(scenario);
  });

  console.log('\nScenario 2: build with fake AdSense and GA4 (dist-e2e/), to test consent');
  if (await buildSiteWithConsent())
    await withOpenSite(browser, { dir: 'dist-e2e', config, blockExternal: true }, checkConsent);
} finally {
  await browser.close();
}

const failures = results.filter(r => !r.ok);
console.log(`\ne2e: ${results.length - failures.length} of ${results.length} checks passed.`);
if (failures.length) {
  for (const f of failures) console.log(`- ${f.name}: ${f.error}`);
  process.exit(1);
}
