// The certificate: unlocked with the complete course, generated in the browser and with no data in the URL.
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { TMP, click, check, step, textOf } from './support.mjs';

export async function checkCertificate({ page, root, log }) {
  await step(
    'certificate: unlocked with the complete course, generated in the browser, name treated as text, nothing in the URL',
    async () => {
      await page.goto(`${root}/certificado/`, { waitUntil: 'networkidle0' });
      // Builds a complete progress from the course map (as if the student had solved everything).
      await page.evaluate(async () => {
        const courseMap = await (await fetch(`${document.documentElement.dataset.assets}data/course.json`)).json();
        const exercises = {};
        for (const m of courseMap.modules)
          for (const a of m.lessons)
            if (a.published) for (const id of a.exercises) exercises[id] = { ok: true, tries: 1, date: '2026-12-29' };
        localStorage.setItem(
          'cdz:progress',
          JSON.stringify({ v: 2, exercises, quizzes: {}, days: ['2026-12-28', '2026-12-29'], last: null })
        );
      });
      await page.reload({ waitUntil: 'networkidle0' });
      await page.waitForSelector('[data-cert="form"]:not([hidden])');
      await page.type('#cert-name', '<img src=x onerror=window.__xss=9> Maria   da Silva');
      log.all.length = 0;
      await click(page, '[data-cert="form"] button[type="submit"]');
      await page.waitForSelector('[data-cert="result"]:not([hidden])');
      const d = await page.evaluate(() => {
        const img = document.querySelector('[data-cert="image"]');
        return {
          src: img.src.slice(0, 22),
          size: img.src.length,
          alt: img.alt,
          width: img.naturalWidth,
          url: location.href,
          xss: window.__xss,
          name: localStorage.getItem('cdz:name'),
          imgs: document.querySelectorAll('main img').length,
        };
      });
      check(d.src === 'data:image/png;base64,' && d.size > 20000, `certificate image: ${d.src} (${d.size})`);
      // Saves the certificate and a capture of the page in test/.tmp/e2e/ for visual checking.
      writeFileSync(
        join(TMP, 'certificate.png'),
        Buffer.from((await page.$eval('[data-cert="image"]', i => i.src)).split(',')[1], 'base64')
      );
      await page.screenshot({ path: join(TMP, 'certificate-page.png') });
      check(d.name === 'img src=x onerror=window.__xss=9 Maria da Silva', `saved name: ${d.name}`);
      check(
        d.alt.includes('Maria da Silva') && /horas/.test(d.alt) && /sem vínculo com o MEC/.test(d.alt),
        `alt: ${d.alt}`
      );
      check(d.xss === undefined && d.imgs === 1, 'the typed name became HTML');
      check(d.url === `${root}/certificado/`, `the URL changed: ${d.url}`);
      check(log.all.length === 0, `generating the certificate made requests: ${log.all}`);
      const text = await textOf(page, 'main');
      for (const snippet of [
        'curso livre',
        'emitido pelo próprio',
        'vínculo com o MEC',
        'não tem verificação por servidor',
        'estimativa',
      ])
        check(text.includes(snippet), `missing the notice "${snippet}" on the certificate page`);
      const share = await page.$eval('[data-certificate-page]', e => e.dataset.courseUrl);
      check(/\/python\/$/.test(share) && !/[?#]/.test(share), `share link: ${share}`);
      // Headless Chrome holds back the second automatic download of the same page; so here the test
      // observes what the button delivers (file name and content) instead of waiting for the file on disk.
      await page.evaluate(() => {
        window.__downloaded = null;
        const create = URL.createObjectURL.bind(URL);
        URL.createObjectURL = blob => {
          window.__blob = blob;
          return create(blob);
        };
        HTMLAnchorElement.prototype.click = function patchedClick() {
          window.__downloaded = { name: this.download, href: this.href.slice(0, 5) };
        };
      });
      await click(page, '[data-cert="download"]');
      const b = await page.evaluate(async () => {
        const bytes = new Uint8Array(await window.__blob.arrayBuffer());
        return {
          ...window.__downloaded,
          type: window.__blob.type,
          size: bytes.length,
          signature: String.fromCharCode(...bytes.slice(1, 4)),
        };
      });
      check(
        b.name === 'certificado-python-do-zero.png' && b.href === 'blob:',
        `certificate download: ${JSON.stringify(b)}`
      );
      check(
        b.type === 'image/png' && b.signature === 'PNG' && b.size > 20000,
        `certificate content: ${JSON.stringify(b)}`
      );
    }
  );
}
