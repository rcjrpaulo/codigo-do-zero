// What is saved on the device: draft, export, import (including a malicious file) and erase.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { DOWNLOADS, FREE, TMP, click, check, setCode, wait, saved, step, textOf } from './support.mjs';

export async function checkData({ page, root }) {
  await step('the interpreter draft is saved and comes back after a reload', async () => {
    await page.goto(`${root}/interpretador-python-online/`, { waitUntil: 'networkidle0' });
    await page.waitForSelector(`${FREE} .editor-text`);
    await setCode(page, FREE, 'meu_rascunho = "<b>não é html</b>"\nprint(meu_rascunho)');
    await page.reload({ waitUntil: 'networkidle0' });
    await page.waitForSelector(`${FREE} .editor-text`);
    check(
      (await page.$eval(`${FREE} .editor-text`, a => a.value)).startsWith('meu_rascunho = "<b>não é html</b>"'),
      'draft lost'
    );
    check((await page.$$(`${FREE} b`)).length === 0, 'the draft became HTML');
  });

  let exported = null;
  await step('export progress: downloads a JSON file with only progress and drafts', async () => {
    await page.goto(`${root}/progresso/`, { waitUntil: 'networkidle0' });
    await click(page, '[data-export]');
    let file = null;
    for (let i = 0; i < 50 && !file; i += 1) {
      await wait(100);
      file = readdirSync(DOWNLOADS).find(f => /^codigo-do-zero-progresso-\d{4}-\d{2}-\d{2}\.json$/.test(f));
    }
    check(file, 'the exported file did not show up');
    exported = join(DOWNLOADS, file);
    const data = JSON.parse(readFileSync(exported, 'utf8'));
    check(data.app === 'codigo-do-zero', 'the app field is missing');
    check(
      JSON.stringify(Object.keys(data).sort()) === '["app","drafts","exportedAt","progress"]',
      `file keys: ${Object.keys(data)}`
    );
    check(data.progress.exercises['seu-primeiro-programa.ola-mundo'].ok === true, 'the progress is not in the file');
  });

  await step('import a malicious or invalid file: refused or cleaned, without executing anything', async () => {
    const input = await page.$('[data-import]');
    const cases = {
      'not-json.json': ['<script>window.__xss=4</script>', /recusada/],
      'other-site.json': [JSON.stringify({ app: 'other', progress: { v: 2 } }), /recusada/],
      'version.json': [JSON.stringify({ app: 'codigo-do-zero', progress: { v: 99 } }), /recusada/],
      'huge.json': [`{"app":"codigo-do-zero","progress":{"v":2},"x":"${'A'.repeat(400000)}"}`, /recusada/],
      'hostile.json': [
        '{"app":"codigo-do-zero","progress":{"v":2,"__proto__":{"polluted":1},"exercises":{"<img src=x onerror=window.__xss=5>":{"ok":true,"tries":1},"__proto__":{"ok":true,"tries":1},"constructor.prototype":{"ok":true,"tries":1},"aula-x.um":{"ok":true,"tries":"<svg onload=window.__xss=6>","date":"javascript:alert(1)"}},"quizzes":{"<script>":"2026-12-30"},"days":["<img src=x onerror=window.__xss=7>"],"last":"javascript:window.__xss=8"},"drafts":{"__proto__":"x","<img>":"y"}}',
        /Importação concluída: 1 exercício no arquivo\. \d+ itens inválidos foram ignorados/,
      ],
    };
    for (const [name, [content, expected]] of Object.entries(cases)) {
      const path = join(TMP, name);
      writeFileSync(path, content);
      await page.$eval('[data-file-status]', s => {
        s.textContent = '';
      });
      await input.uploadFile(path);
      await page.waitForFunction(() => document.querySelector('[data-file-status]').textContent !== '', {
        timeout: 5000,
      });
      const status = await textOf(page, '[data-file-status]');
      check(expected.test(status), `${name}: status "${status}"`);
    }
    const d = await page.evaluate(() => ({
      xss: window.__xss,
      polluted: {}.polluted,
      imgs: document.querySelectorAll('main img, main svg, main script:not([type])').length,
      keys: Object.keys(JSON.parse(localStorage.getItem('cdz:progress')).exercises).sort(),
      all: Object.keys(localStorage),
    }));
    check(d.xss === undefined, `injected code ran (window.__xss = ${d.xss})`);
    check(d.polluted === undefined, 'polluted prototype');
    check(d.imgs === 0, 'HTML injected into the progress page');
    check(
      JSON.stringify(d.keys) === '["aula-x.um","extra.par-ou-impar","seu-primeiro-programa.ola-mundo"]',
      `saved exercises: ${d.keys}`
    );
    check(
      d.all.every(k => k.startsWith('cdz:')),
      `key outside the prefix: ${d.all}`
    );
  });

  await step('certificate locked while the course is not complete', async () => {
    await page.goto(`${root}/certificado/`, { waitUntil: 'networkidle0' });
    await page.waitForFunction(() =>
      /Você concluiu \d+ de \d+ aulas/.test(document.querySelector('[data-cert="state"]').textContent)
    );
    check(await page.$eval('[data-cert="form"]', f => f.hidden), 'certificate form visible too early');
  });

  await step('data saved by the first version of the site (Portuguese keys) is kept', async () => {
    await page.goto(`${root}/sobre/`, { waitUntil: 'networkidle0' });
    await page.evaluate(() => {
      localStorage.setItem(
        'cdz:progresso',
        '{"v":1,"exercicios":{"variaveis.guardar-e-mostrar":{"ok":true,"t":2,"em":"2026-12-30"}},"quizzes":{},"dias":["2026-12-30"],"ultima":"variaveis"}'
      );
      localStorage.setItem('cdz:nome', 'Maria da Silva');
      localStorage.setItem('cdz:rascunho:livre.editor', 'print("rascunho antigo")');
      localStorage.removeItem('cdz:draft:free.editor');
    });
    await page.goto(`${root}/interpretador-python-online/`, { waitUntil: 'networkidle0' });
    await page.waitForSelector(`${FREE} .editor-text`);
    const draft = await page.$eval(`${FREE} .editor-text`, a => a.value);
    check(draft === 'print("rascunho antigo")', `draft: ${draft}`);
    const d = await page.evaluate(() => ({ ...localStorage }));
    const old = Object.keys(d).filter(k => /progresso|nome|rascunho|consentimento/.test(k));
    check(old.length === 0, `old keys left behind: ${old}`);
    check(d['cdz:name'] === 'Maria da Silva', 'name lost');
    const { exercises } = JSON.parse(d['cdz:progress']);
    check(exercises['variaveis.guardar-e-mostrar'].tries === 2, 'old progress lost');
    check(exercises['seu-primeiro-programa.ola-mundo'].ok, 'current progress lost in the merge');
  });

  await step('erase my data: removes only the keys of this site (cdz: prefix)', async () => {
    await page.goto(`${root}/privacidade/`, { waitUntil: 'networkidle0' });
    await page.evaluate(() => {
      localStorage.setItem('other-site:cart', '3 itens');
      localStorage.setItem('theme', 'dark');
    });
    const before = await page.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith('cdz:')).length);
    check(before >= 3, `expected site keys before erasing, there were ${before}`);
    await click(page, '[data-erase]');
    await page.waitForSelector('[data-confirm]:not([hidden])');
    await click(page, '[data-erase-yes]');
    await page.waitForFunction(() => /foi apagado/.test(document.querySelector('[data-erase-status]').textContent));
    const after = await page.evaluate(() => Object.keys(localStorage).sort());
    check(JSON.stringify(after) === '["other-site:cart","theme"]', `keys after erasing: ${after}`);
    await page.evaluate(() => {
      localStorage.removeItem('other-site:cart');
      localStorage.removeItem('theme');
    });
    await page.goto(`${root}/python/`, { waitUntil: 'networkidle0' });
    check(
      (await page.$$('[data-lesson].started, [data-lesson].completed')).length === 0,
      'the map still shows progress after erasing'
    );
  });

  await step('importing the exported file brings the progress back', async () => {
    await page.goto(`${root}/progresso/`, { waitUntil: 'networkidle0' });
    const input = await page.$('[data-import]');
    await input.uploadFile(exported);
    await page.waitForFunction(() =>
      /Importação concluída/.test(document.querySelector('[data-file-status]').textContent)
    );
    await page.waitForFunction(() => /^1\//.test(document.querySelector('[data-p="exercises"]').textContent));
    const p = await saved(page);
    check(
      p.exercises['seu-primeiro-programa.ola-mundo'].ok && p.exercises['extra.par-ou-impar'].ok,
      'incomplete imported progress'
    );
    check(/Você resolveu 1 de/.test(await textOf(page, '[data-p="extras"]')), 'solved extras do not show up');
  });
}
