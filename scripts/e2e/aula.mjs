// A aula: leitura sem JavaScript, exemplo, exercício errado e certo, progresso guardado e mini-quiz.
import { clicar, confere, definirCodigo, espera, guardado, passo, textoDe } from './apoio.mjs';

export async function conferirAula({ page, raiz, base, registro }) {
  const AULA = `${raiz}/python/seu-primeiro-programa/`;

  await passo('sem JavaScript: o texto da aula, o código e a saída dos exemplos aparecem', async () => {
    await page.setJavaScriptEnabled(false);
    await page.goto(AULA, { waitUntil: 'load' });
    const d = await page.evaluate(() => ({
      h1: document.querySelector('h1')?.textContent || '',
      paragrafos: document.querySelectorAll('.prosa p').length,
      codigo: document.querySelector('.lab pre.codigo')?.textContent || '',
      saida: document.querySelector('.lab [data-estatica] pre.saida')?.textContent || '',
      exercicios: document.querySelectorAll('[data-exercicio]').length,
      botoes: document.querySelectorAll('.lab-botoes').length,
    }));
    confere(d.h1.length > 5, 'h1 ausente');
    confere(d.paragrafos > 5, `poucos parágrafos sem JS: ${d.paragrafos}`);
    confere(d.codigo.includes('print('), 'código do exemplo ausente sem JS');
    confere(d.saida.includes('Olá, mundo!'), `saída estática ausente sem JS: "${d.saida}"`);
    confere(d.exercicios >= 2, 'exercícios ausentes sem JS');
    confere(d.botoes === 0, 'não deveria haver botões de rodar sem JS');
    await page.setJavaScriptEnabled(true);
  });

  await passo('a aula abre sem baixar o Python (carregamento só quando o aluno roda código)', async () => {
    registro.todas.length = 0;
    await page.goto(AULA, { waitUntil: 'networkidle0' });
    await page.waitForSelector('.lab.lab-pronto .botao-rodar');
    const python = registro.todas.filter(u => /\/assets\/pyodide-|py-worker|harness\.py/.test(u));
    confere(python.length === 0, `baixou Python antes da hora: ${python.join(', ')}`);
    const bytes = registro.todas.length;
    confere(bytes > 0 && bytes < 25, `requisições na abertura da aula: ${bytes}`);
  });

  await passo('rodar um exemplo: o Python carrega da própria origem, em Web Worker, e mostra a saída', async () => {
    await clicar(page, '.lab[data-lab="exemplo"] .botao-rodar');
    await page.waitForFunction(
      () =>
        document
          .querySelector('.lab[data-lab="exemplo"] .lab-saida:not([data-estatica]) pre.saida')
          ?.textContent.includes('Olá, mundo!'),
      { timeout: 90000 }
    );
    const wasm = registro.todas.filter(u => u.endsWith('pyodide.asm.wasm'));
    confere(
      wasm.length === 1 && wasm[0].startsWith(`${raiz}/assets/pyodide-`),
      `wasm deveria vir da própria origem: ${wasm}`
    );
    const workers = page.workers().length;
    confere(workers === 1, `esperava 1 Web Worker, há ${workers}`);
  });

  await passo('editar um exemplo e rodar de novo', async () => {
    const lab = '.lab[data-lab="exemplo"]';
    await clicar(page, `${lab} .botao-leve`);
    await page.waitForSelector(`${lab} .editor-texto`);
    await definirCodigo(page, lab, 'print("Mudei o exemplo:", 6 * 7)');
    await clicar(page, `${lab} .botao-rodar`);
    await page.waitForFunction(
      s => document.querySelector(`${s} .lab-saida pre.saida`)?.textContent.includes('Mudei o exemplo: 42'),
      { timeout: 30000 },
      lab
    );
  });

  const EX = '[data-exercicio="seu-primeiro-programa.ola-mundo"]';
  await passo('exercício ERRADO: a correção reprova, explica e conta a tentativa', async () => {
    await page.waitForSelector(`${EX} .editor-texto`);
    const travada = await page.$eval(`${EX} details.solucao`, d => d.classList.contains('travada'));
    confere(travada, 'a solução deveria começar travada');
    await page.$eval(`${EX} details.solucao summary`, s => s.click());
    await espera(150);
    confere(!(await page.$eval(`${EX} details.solucao`, d => d.open)), 'a solução abriu antes da primeira tentativa');
    confere(
      /Tente pelo menos uma vez/.test(await textoDe(page, `${EX} .solucao-aviso`)),
      'o aviso da solução travada sumiu da tela'
    );
    await definirCodigo(page, EX, 'print("resposta errada de propósito")');
    await clicar(page, `${EX} .botao-verificar`);
    await page.waitForSelector(`${EX} .resumo-testes`, { timeout: 60000 });
    const resumo = await textoDe(page, `${EX} .resumo-testes`);
    confere(/Ainda não/.test(resumo), `resumo inesperado: ${resumo}`);
    confere((await page.$(`${EX} .lista-testes .teste-falhou`)) !== null, 'faltou marcar o teste que falhou');
    confere(!(await page.$eval(EX, s => s.classList.contains('feito'))), 'exercício errado marcado como feito');
    const p = await guardado(page);
    const item = p.exercicios['seu-primeiro-programa.ola-mundo'];
    confere(item && item.ok === false && item.t === 1, `progresso depois do erro: ${JSON.stringify(item)}`);
    await page.$eval(`${EX} details.solucao summary`, s => s.click());
    await espera(150);
    confere(await page.$eval(`${EX} details.solucao`, d => d.open), 'a solução deveria abrir depois de tentar');
  });

  await passo('exercício CERTO: passa nos testes, marca como resolvido e salva no aparelho', async () => {
    const solucao = await page.$eval(`${EX} details.solucao pre.codigo`, p => p.textContent);
    await definirCodigo(page, EX, solucao);
    await clicar(page, `${EX} .botao-verificar`);
    await page.waitForFunction(s => document.querySelector(`${s} .resumo-ok`), { timeout: 60000 }, EX);
    confere(await page.$eval(EX, s => s.classList.contains('feito')), 'exercício certo sem a marca de feito');
    const p = await guardado(page);
    const item = p.exercicios['seu-primeiro-programa.ola-mundo'];
    confere(
      item.ok === true && item.t === 2 && /^\d{4}-\d{2}-\d{2}$/.test(item.em),
      `progresso depois do acerto: ${JSON.stringify(item)}`
    );
    confere(
      p.dias.length === 1 && p.ultima === 'seu-primeiro-programa',
      `dias/ultima: ${JSON.stringify([p.dias, p.ultima])}`
    );
  });

  await passo(
    'progresso continua depois de recarregar: aula, mapa do curso, início e página de progresso',
    async () => {
      await page.reload({ waitUntil: 'networkidle0' });
      await page.waitForSelector(`${EX}.feito .selo-feito`);
      const frase = await textoDe(page, '[data-aula-frase]');
      confere(/1 de \d exercícios/.test(frase), `frase da aula: ${frase}`);
      await page.goto(`${raiz}/python/`, { waitUntil: 'networkidle0' });
      await page.waitForSelector('[data-aula="seu-primeiro-programa"].iniciada');
      confere(
        /Continuar de onde parei/.test(await textoDe(page, '[data-mapa="continuar"]')),
        'faltou "Continuar de onde parei" no mapa'
      );
      await page.goto(`${raiz}/`, { waitUntil: 'networkidle0' });
      await page.waitForFunction(() =>
        /Continuar de onde parei/.test(document.querySelector('[data-continuar-href]')?.textContent || '')
      );
      const href = await page.$eval('[data-continuar-href]', a => a.getAttribute('href'));
      confere(href === `${base}/python/seu-primeiro-programa/`, `link de continuar: ${href}`);
      await page.goto(`${raiz}/progresso/`, { waitUntil: 'networkidle0' });
      await page.waitForFunction(() => /^1\//.test(document.querySelector('[data-p="exercicios"]')?.textContent || ''));
      confere((await textoDe(page, '[data-p="sequencia"]')) === '1', 'sequência de dias deveria ser 1');
    }
  );

  await passo('mini-quiz: resposta errada e certa dão retorno; quiz completo fica registrado', async () => {
    await page.goto(AULA, { waitUntil: 'networkidle0' });
    await page.waitForSelector('.quiz-pergunta button');
    const total = await page.$$eval('.quiz-pergunta', l => l.length);
    // primeira pergunta: erra de propósito antes
    await page.evaluate(() => {
      const p = document.querySelector('.quiz-pergunta');
      const certa = Number(p.dataset.certa);
      const errada = [...p.querySelectorAll('input[type="radio"]')].find(r => Number(r.value) !== certa);
      errada.click();
      p.querySelector('button').click();
    });
    confere(await page.$eval('.quiz-pergunta', p => p.classList.contains('errada')), 'resposta errada não foi marcada');
    await page.evaluate(() => {
      for (const p of document.querySelectorAll('.quiz-pergunta')) {
        [...p.querySelectorAll('input[type="radio"]')].find(r => r.value === p.dataset.certa).click();
        p.querySelector('button').click();
      }
    });
    confere(
      (await page.$$eval('.quiz-pergunta.certa', l => l.length)) === total,
      'nem todas as perguntas ficaram certas'
    );
    const p = await guardado(page);
    confere(/^\d{4}-\d{2}-\d{2}$/.test(p.quizzes['seu-primeiro-programa'] || ''), 'quiz não registrado no progresso');
  });
}
