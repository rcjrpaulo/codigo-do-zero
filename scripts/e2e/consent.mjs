// With AdSense and GA4 configured (a separate build), nothing from Google loads before consent.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, TMP, recordFailure, click, check, wait, step } from './support.mjs';

/** Generates and checks dist-e2e/ with fake accounts. Returns false if the build failed. */
export async function buildSiteWithConsent() {
  const defaultConfig = JSON.parse(readFileSync(join(ROOT, 'site.config.json'), 'utf8'));
  const configFile = join(TMP, 'config-consent.json');
  writeFileSync(
    configFile,
    JSON.stringify({
      ...defaultConfig,
      contactEmail: 'contato@example.com',
      adsenseClient: 'ca-pub-0000000000000000',
      adsenseSlots: { content: '1234567890' },
      ga4Id: 'G-TESTE00000',
      pixKey: 'contato@example.com',
      affiliates: {
        book: { label: 'Livro de exemplo', url: 'https://example.com/livro?ref=teste', description: 'Exemplo.' },
      },
    })
  );
  const build = spawnSync(process.execPath, [join(ROOT, 'scripts', 'build.mjs')], {
    env: { ...process.env, SITE_CONFIG: configFile, OUTPUT: 'dist-e2e' },
    encoding: 'utf8',
  });
  if (build.status !== 0) {
    recordFailure('build with monetization enabled', build.stdout + build.stderr);
    return false;
  }
  const checkRun = spawnSync(process.execPath, [join(ROOT, 'scripts', 'check.mjs')], {
    env: { ...process.env, SITE_CONFIG: configFile, OUTPUT: 'dist-e2e' },
    encoding: 'utf8',
  });
  await step(
    'the build with monetization enabled passes the check (CSP with Google only in this build, security.txt present)',
    async () => {
      check(checkRun.status === 0, checkRun.stdout + checkRun.stderr);
      check(existsSync(join(ROOT, 'dist-e2e', '.well-known', 'security.txt')), 'security.txt is missing');
    }
  );
  return true;
}

export async function checkConsent({ page, root, log }) {
  const google = snippet => log.external.filter(u => u.includes(snippet));
  const LESSON = `${root}/python/seu-primeiro-programa/`;

  await step('first visit: notice shows up, nothing is requested from Google, no box comes checked', async () => {
    await page.goto(LESSON, { waitUntil: 'networkidle0' });
    await page.waitForSelector('.consent');
    const d = await page.evaluate(() => ({
      buttons: [...document.querySelectorAll('.consent-buttons button')].map(b => b.textContent),
      widths: [...document.querySelectorAll('.consent-buttons button')]
        .slice(0, 2)
        .map(b => Math.round(b.getBoundingClientRect().width)),
      classes: [...document.querySelectorAll('.consent-buttons button')].slice(0, 2).map(b => b.className),
      selected: document.querySelectorAll('.consent input:checked').length,
      boxes: document.querySelectorAll('.consent input[type="checkbox"]').length,
      visibleAd: [...document.querySelectorAll('.ad-slot')].some(a => !a.hidden),
      spaces: document.querySelectorAll('.ad-slot').length,
      consent: JSON.stringify(Array.from(window.dataLayer[0])),
      scripts: [...document.scripts].filter(s => /google/.test(s.src)).length,
      saved: localStorage.getItem('cdz:consent'),
      cookies: document.cookie,
    }));
    check(JSON.stringify(d.buttons) === '["Recusar tudo","Aceitar tudo","Escolher"]', `buttons: ${d.buttons}`);
    check(
      d.widths[0] === d.widths[1] && d.classes[0] === d.classes[1],
      `refusing and accepting must have the same prominence: ${d.widths} ${d.classes}`
    );
    check(d.boxes === 2 && d.selected === 0, `boxes: ${d.boxes}, checked: ${d.selected}`);
    check(d.spaces >= 1 && !d.visibleAd, 'ad slot visible before consent');
    check(
      d.consent ===
        '["consent","default",{"ad_storage":"denied","ad_user_data":"denied","ad_personalization":"denied","analytics_storage":"denied"}]',
      `default Consent Mode: ${d.consent}`
    );
    check(d.scripts === 0 && d.saved === null && d.cookies === '', 'something was loaded or saved before the choice');
    check(log.external.length === 0, `external requests before consent: ${log.external}`);
    // On the phone: the notice fits entirely on the screen and does not cover the whole page.
    await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
    await page.reload({ waitUntil: 'networkidle0' });
    await page.waitForSelector('.consent');
    await page.screenshot({ path: join(TMP, 'consent-phone.png') });
    const phone = await page.evaluate(() => {
      const r = document.querySelector('.consent').getBoundingClientRect();
      return {
        width: document.documentElement.scrollWidth,
        top: Math.round(r.top),
        base: Math.round(r.bottom),
        left: Math.round(r.left),
        right: Math.round(r.right),
        height: Math.round(r.height),
      };
    });
    await page.setViewport({ width: 1280, height: 900 });
    await page.reload({ waitUntil: 'networkidle0' });
    await page.waitForSelector('.consent');
    check(
      phone.width <= 390 && phone.left >= 0 && phone.right <= 390 && phone.top >= 0 && phone.base <= 844,
      `notice off the phone screen: ${JSON.stringify(phone)}`
    );
    check(phone.height < 844 * 0.6, `the notice covers more than half of the phone screen: ${JSON.stringify(phone)}`);
    check(log.external.length === 0, `external requests before consent: ${log.external}`);
  });

  await step('the notice does not stop anyone from studying: code runs without answering it', async () => {
    await click(page, '.lab[data-lab="example"] .button-run');
    await page.waitForFunction(
      () =>
        document
          .querySelector('.lab[data-lab="example"] .lab-output:not([data-static]) pre.output')
          ?.textContent.includes('Olá, mundo!'),
      { timeout: 90000 }
    );
    check(log.external.length === 0, `external requests: ${log.external}`);
  });

  await step(
    'refuse all: one click, the notice goes away, nothing from Google loads, not even after a reload',
    async () => {
      await page.evaluate(() => document.querySelector('.consent-buttons button').click());
      await page.waitForFunction(() => !document.querySelector('.consent'));
      const c = await page.evaluate(() => JSON.parse(localStorage.getItem('cdz:consent')));
      check(c.ads === false && c.analytics === false, `saved choice: ${JSON.stringify(c)}`);
      await page.reload({ waitUntil: 'networkidle0' });
      await page.goto(`${root}/`, { waitUntil: 'networkidle0' });
      check((await page.$('.consent')) === null, 'the notice came back after refusing');
      check(log.external.length === 0, `external requests after refusing: ${log.external}`);
      check((await page.evaluate(() => document.cookie)) === '', 'cookie set after refusing');
    }
  );

  await step(
    'the privacy preferences link in the footer reopens it; choosing only analytics loads only Analytics',
    async () => {
      await click(page, '[data-open-consent]');
      await page.waitForSelector('.consent');
      await page.evaluate(() =>
        [...document.querySelectorAll('.consent-buttons button')].find(b => b.textContent === 'Escolher').click()
      );
      await page.waitForSelector('.consent-options:not([hidden])');
      check((await page.$$eval('.consent input:checked', l => l.length)) === 0, 'box checked without the user asking');
      await page.evaluate(() => {
        document.querySelectorAll('.consent input[type="checkbox"]')[1].click();
        [...document.querySelectorAll('.consent-buttons button')]
          .find(b => b.textContent === 'Salvar escolhas')
          .click();
      });
      await page.waitForFunction(() => !document.querySelector('.consent'));
      await wait(500);
      check(
        google('googletagmanager.com/gtag/js?id=G-TESTE00000').length === 1,
        `Analytics should have been requested once: ${log.external}`
      );
      check(google('googlesyndication').length === 0, 'AdSense loaded without consent for ads');
      const d = await page.evaluate(() => ({
        ad: [...document.querySelectorAll('.ad-slot')].some(a => !a.hidden),
        update: JSON.stringify(
          window.dataLayer
            .filter(x => x[0] === 'consent')
            .map(x => Array.from(x))
            .pop()
        ),
      }));
      check(!d.ad, 'ad slot visible without consent for ads');
      check(
        d.update.includes('"analytics_storage":"granted"') && d.update.includes('"ad_storage":"denied"'),
        `Consent Mode after the choice: ${d.update}`
      );
    }
  );

  await step('accept all: AdSense loads, always with non-personalized ads', async () => {
    await page.goto(LESSON, { waitUntil: 'networkidle0' });
    await click(page, '[data-open-consent]');
    await page.waitForSelector('.consent');
    await page.evaluate(() =>
      [...document.querySelectorAll('.consent-buttons button')].find(b => b.textContent === 'Aceitar tudo').click()
    );
    await page.waitForFunction(() => !document.querySelector('.consent'));
    await wait(500);
    check(
      google('pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-0000000000000000').length >= 1,
      `AdSense was not requested: ${log.external}`
    );
    const d = await page.evaluate(() => ({
      npa: window.adsbygoogle.requestNonPersonalizedAds,
      consent: JSON.stringify(
        window.dataLayer
          .filter(x => x[0] === 'consent')
          .map(x => Array.from(x))
          .pop()
      ),
      visible: [...document.querySelectorAll('.ad-slot')].some(a => !a.hidden),
    }));
    check(d.npa === 1, 'requestNonPersonalizedAds should be 1');
    check(
      d.consent.includes('"ad_personalization":"denied"') && d.consent.includes('"ad_storage":"granted"'),
      `Consent Mode after accepting: ${d.consent}`
    );
    check(d.visible, 'ad slot still hidden after consent');
  });

  await step('withdraw consent: goes back to loading nothing from Google', async () => {
    await click(page, '[data-open-consent]');
    await page.waitForSelector('.consent');
    await Promise.all([
      page.waitForNavigation({ waitUntil: 'networkidle0' }),
      page.evaluate(() => document.querySelector('.consent-buttons button').click()),
    ]);
    log.external.length = 0;
    await page.goto(`${root}/python/`, { waitUntil: 'networkidle0' });
    check(log.external.length === 0, `external requests after withdrawing consent: ${log.external}`);
  });

  await step('affiliate links identified and with rel="sponsored"; Pix only with the key configured', async () => {
    await page.goto(`${root}/guias/`, { waitUntil: 'load' });
    const html = await page.content();
    const affiliate = /<a [^>]*href="https:\/\/example\.com\/livro\?ref=teste"[^>]*>/.exec(html);
    const pageHtml = affiliate ? html : await (await page.goto(`${root}/sobre/`, { waitUntil: 'load' })).text();
    const link = /<a [^>]*href="https:\/\/example\.com\/livro\?ref=teste"[^>]*>/.exec(pageHtml);
    check(link, 'the configured affiliate link did not show up on /guias/ or /sobre/');
    check(
      /rel="[^"]*sponsored[^"]*"/.test(link[0]) && /noopener/.test(link[0]) && /noreferrer/.test(link[0]),
      `affiliate rel: ${link[0]}`
    );
    check(/link de afiliado/i.test(pageHtml), 'missing the affiliate link label');
    const about = await (await page.goto(`${root}/sobre/`, { waitUntil: 'load' })).text();
    check(
      /Apoie o projeto/.test(about) ||
        /Apoie o projeto/.test(await (await page.goto(`${root}/`, { waitUntil: 'load' })).text()),
      'the Pix block did not show up with the key configured'
    );
  });

  await step('no CSP violations or console errors in the consent scenario', async () => {
    check(log.console.length === 0, `console:\n${[...new Set(log.console)].join('\n')}`);
  });
}
