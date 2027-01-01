// The free interpreter: inputs, explained errors, isolation of pasted code and infinite loops.
import { FREE, FAST, click, check, setCode, setInputs, wait, waitForEnd, step, textOf } from './support.mjs';

export async function checkInterpreter({ page, root, base, log }) {
  await step('interpreter: input() reads from the inputs field, without a browser prompt', async () => {
    await page.goto(`${root}/interpretador-python-online/`, { waitUntil: 'networkidle0' });
    await page.waitForSelector(`${FREE} .editor-text`);
    await setCode(
      page,
      FREE,
      'nome = input("Qual é o seu nome? ")\nidade = int(input("Idade: "))\nprint("Oi,", nome)\nprint("Ano que vem:", idade + 1)'
    );
    await setInputs(page, FREE, 'Ana\n20');
    await click(page, `${FREE} .button-run`);
    await waitForEnd(page, FREE);
    const output = await textOf(page, `${FREE} .lab-output pre.output`);
    check(
      output === 'Qual é o seu nome? Ana\nIdade: 20\nOi, Ana\nAno que vem: 21\n',
      `unexpected output: ${JSON.stringify(output)}`
    );
  });

  await step('input() without an input: error explained in Portuguese, without freezing', async () => {
    await setInputs(page, FREE, '');
    await click(page, `${FREE} .button-run`);
    await waitForEnd(page, FREE);
    const error = await textOf(page, `${FREE} .error-explained`);
    check(/Entradas/.test(error), `EOFError explanation: ${error}`);
  });

  await step('output that looks like HTML is shown as text and nothing is executed', async () => {
    const workload =
      '<img src=x onerror="window.__xss=1"><script>window.__xss=2</script><a href="javascript:window.__xss=3">x</a>';
    await setCode(page, FREE, `print(${JSON.stringify(workload)})\nraise ValueError(${JSON.stringify(workload)})`);
    await click(page, `${FREE} .button-run`);
    await waitForEnd(page, FREE);
    const d = await page.evaluate(s => {
      const lab = document.querySelector(s);
      return {
        output: lab.querySelector('.lab-output pre.output').textContent,
        error: lab.querySelector('.output-error')?.textContent || '',
        injected: lab.querySelectorAll('.lab-output img, .lab-output script, .lab-output a[href^="javascript"]').length,
        xss: window.__xss,
      };
    }, FREE);
    check(d.output === `${workload}\n`, `output changed: ${d.output}`);
    check(d.error.includes(workload), 'the error text should contain the payload as text');
    check(d.injected === 0, 'HTML elements were created from the output');
    check(d.xss === undefined, `injected code ran (window.__xss = ${d.xss})`);
  });

  await step('pasted code cannot use the network or the storage from Python', async () => {
    await setCode(
      page,
      FREE,
      'import js\nfor nome in ["fetch", "XMLHttpRequest", "WebSocket", "indexedDB", "caches", "Worker"]:\n    print(nome, getattr(js, nome, None))\ntry:\n    js.fetch("https://example.com/?vazou=1")\n    print("PEDIU")\nexcept Exception as erro:\n    print("bloqueado")'
    );
    await click(page, `${FREE} .button-run`);
    await waitForEnd(page, FREE);
    const output = await textOf(page, `${FREE} .lab-output pre.output`);
    check(
      output ===
        'fetch None\nXMLHttpRequest None\nWebSocket None\nindexedDB None\ncaches None\nWorker None\nbloqueado\n',
      `output: ${JSON.stringify(output)}`
    );
    check(log.external.length === 0, `external request made by the student code: ${log.external}`);
  });

  await step('common error explained in Portuguese, with the line and the link to the error page', async () => {
    await setCode(page, FREE, 'idade = 20\nprint(idadee)');
    await click(page, `${FREE} .button-run`);
    await waitForEnd(page, FREE);
    const d = await page.evaluate(s => {
      const lab = document.querySelector(s);
      return {
        raw: lab.querySelector('.output-error').textContent,
        box: lab.querySelector('.error-explained').textContent,
        line: lab.querySelector('.error-line')?.textContent,
        link: lab.querySelector('.error-explained a')?.getAttribute('href'),
      };
    }, FREE);
    check(/NameError/.test(d.raw), `traceback: ${d.raw}`);
    check(/idadee/.test(d.box) && d.line === 'linha 2', `explanation: ${d.box} / ${d.line}`);
    check(d.link === `${base}/erros-do-python/nameerror/`, `error link: ${d.link}`);
  });

  await step('infinite loop: the Stop button interrupts right away and the page keeps responding', async () => {
    await setCode(page, FREE, 'contador = 0\nwhile True:\n    contador = contador + 1');
    await click(page, `${FREE} .button-run`);
    await page.waitForSelector(`${FREE} .button-stop:not([hidden])`);
    await wait(1200);
    // The tab cannot be frozen: a simple calculation in the page responds while the loop runs in the Worker.
    const alive = await Promise.race([page.evaluate(() => 21 * 2), wait(3000).then(() => 'frozen')]);
    check(alive === 42, 'the tab froze during the infinite loop');
    const before = Date.now();
    await click(page, `${FREE} .button-stop`);
    await waitForEnd(page, FREE, 5000);
    check(Date.now() - before < 3000, 'took too long to stop');
    check(
      /interrompido por você/.test(await textOf(page, `${FREE} .lab-output-extra`)),
      'missing the interruption notice'
    );
    await setCode(page, FREE, 'print("voltei", 2 + 2)');
    await click(page, `${FREE} .button-run`);
    await waitForEnd(page, FREE);
    check(
      (await textOf(page, `${FREE} .lab-output pre.output`)) === 'voltei 4\n',
      'Python did not work again after stopping'
    );
  });

  await step('loop that prints without stopping: the output is truncated and the student is told', async () => {
    await setCode(page, FREE, 'while True:\n    print("repetindo " * 20)');
    await click(page, `${FREE} .button-run`);
    await waitForEnd(page, FREE, 30000);
    check(/texto demais/.test(await textOf(page, `${FREE} .lab-output-extra`)), 'missing the too much text notice');
  });

  if (!FAST) {
    await step('infinite loop without clicking Stop: the 15 s time limit interrupts it on its own', async () => {
      await setCode(page, FREE, 'while True:\n    pass');
      const before = Date.now();
      await click(page, `${FREE} .button-run`);
      await waitForEnd(page, FREE, 25000);
      const elapsed = (Date.now() - before) / 1000;
      check(elapsed >= 14 && elapsed < 20, `interrupted in ${elapsed.toFixed(1)} s`);
      check(
        /passou de 15 segundos/.test(await textOf(page, `${FREE} .lab-output-extra`)),
        'missing the time limit notice'
      );
    });
  }
}
