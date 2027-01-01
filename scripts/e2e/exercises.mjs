// Extra exercises: interrupted grading, real typing in the editor and an exercise that reads a file.
import { click, check, setCode, waitForEnd, saved, step, textOf } from './support.mjs';

export async function checkExercises({ page, root }) {
  await step('exercise with an infinite loop on Verify: fails by time, without freezing', async () => {
    await page.goto(`${root}/exercicios-de-python-resolvidos/par-ou-impar/`, { waitUntil: 'networkidle0' });
    const S = '[data-exercise="extra.par-ou-impar"]';
    await page.waitForSelector(`${S} .editor-text`);
    await setCode(page, S, 'n = int(input())\nwhile True:\n    pass');
    await click(page, `${S} .button-verify`);
    await page.waitForSelector(`${S} .button-stop:not([hidden])`);
    await click(page, `${S} .button-stop`);
    await waitForEnd(page, S, 8000);
    const p = await saved(page);
    check(!p.exercises['extra.par-ou-impar']?.ok, 'an interrupted exercise cannot count as solved');
  });

  await step('solved exercise page: real typing (Tab indents), verify and mark as solved', async () => {
    const S = '[data-exercise="extra.par-ou-impar"]';
    await setCode(page, S, '');
    await page.focus(`${S} .editor-text`);
    await page.keyboard.type('n = int(input())\nif n % 2 == 0:\n');
    await page.keyboard.type('print("Par")\n');
    await page.keyboard.press('Backspace');
    await page.keyboard.type('else:\n');
    await page.keyboard.type('print("Ímpar")');
    const typed = await page.$eval(`${S} .editor-text`, a => a.value);
    check(
      typed === 'n = int(input())\nif n % 2 == 0:\n    print("Par")\nelse:\n    print("Ímpar")',
      `editor with automatic indentation: ${JSON.stringify(typed)}`
    );
    await page.keyboard.press('Tab'); // completes up to the next column multiple of 4, without taking focus away from the editor
    check(
      (await page.$eval(`${S} .editor-text`, a => a.value)).endsWith('print("Ímpar")  '),
      'Tab should complete the indentation up to the next column multiple of 4'
    );
    check(
      await page.evaluate(s => document.activeElement === document.querySelector(`${s} .editor-text`), S),
      'Tab took focus away from the editor'
    );
    await page.keyboard.press('Backspace');
    await page.keyboard.press('Backspace');
    await click(page, `${S} .button-verify`);
    await page.waitForFunction(s => document.querySelector(`${s} .summary-ok`), { timeout: 60000 }, S);
    const p = await saved(page);
    check(p.exercises['extra.par-ou-impar'].ok === true, 'the extra exercise was not saved');
    await page.goto(`${root}/exercicios-de-python-resolvidos/`, { waitUntil: 'networkidle0' });
    await page.waitForSelector('[data-extra="extra.par-ou-impar"].completed');
  });

  await step(
    'exercise that reads a file: Run already has the file of one of the test cases and tells its name',
    async () => {
      await page.goto(`${root}/python/ler-arquivos/`, { waitUntil: 'networkidle0' });
      const S = '[data-exercise="ler-arquivos.mostrar-o-recado"]';
      await page.waitForSelector(`${S} .editor-text`);
      check((await textOf(page, `${S} .lab-files`)).includes('recado.txt'), 'did not tell the file name');
      await setCode(page, S, 'with open("recado.txt", encoding="utf-8") as arquivo:\n    print(arquivo.read())');
      await click(page, `${S} .button-run`);
      await waitForEnd(page, S);
      const output = await textOf(page, S);
      check(output.includes('Volto às 18h.'), 'Run did not find the file of the test case');
      check(!output.includes('FileNotFoundError'), 'Run hit FileNotFoundError');
    }
  );
}
