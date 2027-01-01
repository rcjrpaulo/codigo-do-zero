// The lesson: reading without JavaScript, example, wrong and right exercise, saved progress and mini quiz.
import { click, check, setCode, wait, saved, step, textOf } from './support.mjs';

export async function checkLesson({ page, root, base, log }) {
  const LESSON = `${root}/python/seu-primeiro-programa/`;

  await step('without JavaScript: the lesson text, the code and the output of the examples show up', async () => {
    await page.setJavaScriptEnabled(false);
    await page.goto(LESSON, { waitUntil: 'load' });
    const d = await page.evaluate(() => ({
      h1: document.querySelector('h1')?.textContent || '',
      paragraphs: document.querySelectorAll('.prose p').length,
      code: document.querySelector('.lab pre.code')?.textContent || '',
      output: document.querySelector('.lab [data-static] pre.output')?.textContent || '',
      exercises: document.querySelectorAll('[data-exercise]').length,
      buttons: document.querySelectorAll('.lab-buttons').length,
    }));
    check(d.h1.length > 5, 'h1 is missing');
    check(d.paragraphs > 5, `few paragraphs without JS: ${d.paragraphs}`);
    check(d.code.includes('print('), 'example code missing without JS');
    check(d.output.includes('Olá, mundo!'), `static output missing without JS: "${d.output}"`);
    check(d.exercises >= 2, 'exercises missing without JS');
    check(d.buttons === 0, 'there should be no run buttons without JS');
    await page.setJavaScriptEnabled(true);
  });

  await step('the lesson opens without downloading Python (it only loads when the student runs code)', async () => {
    log.all.length = 0;
    await page.goto(LESSON, { waitUntil: 'networkidle0' });
    await page.waitForSelector('.lab.lab-ready .button-run');
    const python = log.all.filter(u => /\/assets\/pyodide-|py-worker|harness\.py/.test(u));
    check(python.length === 0, `downloaded Python too early: ${python.join(', ')}`);
    const bytes = log.all.length;
    check(bytes > 0 && bytes < 25, `requests when opening the lesson: ${bytes}`);
  });

  await step('run an example: Python loads from our own origin, in a Web Worker, and shows the output', async () => {
    await click(page, '.lab[data-lab="example"] .button-run');
    await page.waitForFunction(
      () =>
        document
          .querySelector('.lab[data-lab="example"] .lab-output:not([data-static]) pre.output')
          ?.textContent.includes('Olá, mundo!'),
      { timeout: 90000 }
    );
    const wasm = log.all.filter(u => u.endsWith('pyodide.asm.wasm'));
    check(
      wasm.length === 1 && wasm[0].startsWith(`${root}/assets/pyodide-`),
      `the wasm should come from our own origin: ${wasm}`
    );
    const workers = page.workers().length;
    check(workers === 1, `expected 1 Web Worker, there are ${workers}`);
  });

  await step('edit an example and run it again', async () => {
    const lab = '.lab[data-lab="example"]';
    await click(page, `${lab} .button-light`);
    await page.waitForSelector(`${lab} .editor-text`);
    await setCode(page, lab, 'print("Mudei o exemplo:", 6 * 7)');
    await click(page, `${lab} .button-run`);
    await page.waitForFunction(
      s => document.querySelector(`${s} .lab-output pre.output`)?.textContent.includes('Mudei o exemplo: 42'),
      { timeout: 30000 },
      lab
    );
  });

  const EX = '[data-exercise="seu-primeiro-programa.ola-mundo"]';
  await step('WRONG exercise: the grading fails it, explains and counts the attempt', async () => {
    await page.waitForSelector(`${EX} .editor-text`);
    const locked = await page.$eval(`${EX} details.solution`, d => d.classList.contains('locked'));
    check(locked, 'the solution should start locked');
    await page.$eval(`${EX} details.solution summary`, s => s.click());
    await wait(150);
    check(!(await page.$eval(`${EX} details.solution`, d => d.open)), 'the solution opened before the first attempt');
    check(
      /Tente pelo menos uma vez/.test(await textOf(page, `${EX} .solution-notice`)),
      'the locked solution notice disappeared from the screen'
    );
    await setCode(page, EX, 'print("resposta errada de propósito")');
    await click(page, `${EX} .button-verify`);
    await page.waitForSelector(`${EX} .test-case-summary`, { timeout: 60000 });
    const summary = await textOf(page, `${EX} .test-case-summary`);
    check(/Ainda não/.test(summary), `unexpected summary: ${summary}`);
    check((await page.$(`${EX} .test-case-list .test-case-failed`)) !== null, 'did not mark the test case that failed');
    check(!(await page.$eval(EX, s => s.classList.contains('solved'))), 'wrong exercise marked as solved');
    const p = await saved(page);
    const item = p.exercises['seu-primeiro-programa.ola-mundo'];
    check(item && item.ok === false && item.tries === 1, `progress after the error: ${JSON.stringify(item)}`);
    await page.$eval(`${EX} details.solution summary`, s => s.click());
    await wait(150);
    check(await page.$eval(`${EX} details.solution`, d => d.open), 'the solution should open after an attempt');
  });

  await step('RIGHT exercise: passes the test cases, marks it as solved and saves it on the device', async () => {
    const solution = await page.$eval(`${EX} details.solution pre.code`, p => p.textContent);
    await setCode(page, EX, solution);
    await click(page, `${EX} .button-verify`);
    await page.waitForFunction(s => document.querySelector(`${s} .summary-ok`), { timeout: 60000 }, EX);
    check(await page.$eval(EX, s => s.classList.contains('solved')), 'right exercise without the solved mark');
    const p = await saved(page);
    const item = p.exercises['seu-primeiro-programa.ola-mundo'];
    check(
      item.ok === true && item.tries === 2 && /^\d{4}-\d{2}-\d{2}$/.test(item.date),
      `progress after solving: ${JSON.stringify(item)}`
    );
    check(p.days.length === 1 && p.last === 'seu-primeiro-programa', `days/last: ${JSON.stringify([p.days, p.last])}`);
  });

  await step('progress continues after a reload: lesson, course map, home and progress page', async () => {
    await page.reload({ waitUntil: 'networkidle0' });
    await page.waitForSelector(`${EX}.solved .badge-solved`);
    const sentence = await textOf(page, '[data-lesson-sentence]');
    check(/1 de \d exercícios/.test(sentence), `lesson sentence: ${sentence}`);
    await page.goto(`${root}/python/`, { waitUntil: 'networkidle0' });
    await page.waitForSelector('[data-lesson="seu-primeiro-programa"].started');
    check(
      /Continuar de onde parei/.test(await textOf(page, '[data-map="continue"]')),
      'missing the continue button on the map'
    );
    await page.goto(`${root}/`, { waitUntil: 'networkidle0' });
    await page.waitForFunction(() =>
      /Continuar de onde parei/.test(document.querySelector('[data-continue-href]')?.textContent || '')
    );
    const href = await page.$eval('[data-continue-href]', a => a.getAttribute('href'));
    check(href === `${base}/python/seu-primeiro-programa/`, `continue link: ${href}`);
    await page.goto(`${root}/progresso/`, { waitUntil: 'networkidle0' });
    await page.waitForFunction(() => /^1\//.test(document.querySelector('[data-p="exercises"]')?.textContent || ''));
    check((await textOf(page, '[data-p="streak"]')) === '1', 'the day streak should be 1');
  });

  await step('mini quiz: wrong and right answers give feedback; a complete quiz is recorded', async () => {
    await page.goto(LESSON, { waitUntil: 'networkidle0' });
    await page.waitForSelector('.quiz-question button');
    const total = await page.$$eval('.quiz-question', l => l.length);
    // first question: fails on purpose before
    await page.evaluate(() => {
      const p = document.querySelector('.quiz-question');
      const correct = Number(p.dataset.correct);
      const wrong = [...p.querySelectorAll('input[type="radio"]')].find(r => Number(r.value) !== correct);
      wrong.click();
      p.querySelector('button').click();
    });
    check(await page.$eval('.quiz-question', p => p.classList.contains('wrong')), 'the wrong answer was not marked');
    await page.evaluate(() => {
      for (const p of document.querySelectorAll('.quiz-question')) {
        [...p.querySelectorAll('input[type="radio"]')].find(r => r.value === p.dataset.correct).click();
        p.querySelector('button').click();
      }
    });
    check((await page.$$eval('.quiz-question.correct', l => l.length)) === total, 'not every question ended up right');
    const p = await saved(page);
    check(/^\d{4}-\d{2}-\d{2}$/.test(p.quizzes['seu-primeiro-programa'] || ''), 'quiz not recorded in the progress');
  });
}
