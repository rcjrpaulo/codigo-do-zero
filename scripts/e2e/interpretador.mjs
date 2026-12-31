// O interpretador livre: entradas, erros explicados, isolamento do código colado e laços infinitos.
import {
  LIVRE,
  RAPIDO,
  clicar,
  confere,
  definirCodigo,
  definirEntradas,
  espera,
  esperarFim,
  passo,
  textoDe,
} from './apoio.mjs';

export async function conferirInterpretador({ page, raiz, base, registro }) {
  await passo('interpretador: input() lê do campo Entradas, sem prompt do navegador', async () => {
    await page.goto(`${raiz}/interpretador-python-online/`, { waitUntil: 'networkidle0' });
    await page.waitForSelector(`${LIVRE} .editor-texto`);
    await definirCodigo(
      page,
      LIVRE,
      'nome = input("Qual é o seu nome? ")\nidade = int(input("Idade: "))\nprint("Oi,", nome)\nprint("Ano que vem:", idade + 1)'
    );
    await definirEntradas(page, LIVRE, 'Ana\n20');
    await clicar(page, `${LIVRE} .botao-rodar`);
    await esperarFim(page, LIVRE);
    const saida = await textoDe(page, `${LIVRE} .lab-saida pre.saida`);
    confere(
      saida === 'Qual é o seu nome? Ana\nIdade: 20\nOi, Ana\nAno que vem: 21\n',
      `saída inesperada: ${JSON.stringify(saida)}`
    );
  });

  await passo('input() sem entrada: erro explicado em português, sem travar', async () => {
    await definirEntradas(page, LIVRE, '');
    await clicar(page, `${LIVRE} .botao-rodar`);
    await esperarFim(page, LIVRE);
    const erro = await textoDe(page, `${LIVRE} .erro-explicado`);
    confere(/Entradas/.test(erro), `explicação do EOFError: ${erro}`);
  });

  await passo('saída com cara de HTML é mostrada como texto e nada é executado', async () => {
    const carga =
      '<img src=x onerror="window.__xss=1"><script>window.__xss=2</script><a href="javascript:window.__xss=3">x</a>';
    await definirCodigo(page, LIVRE, `print(${JSON.stringify(carga)})\nraise ValueError(${JSON.stringify(carga)})`);
    await clicar(page, `${LIVRE} .botao-rodar`);
    await esperarFim(page, LIVRE);
    const d = await page.evaluate(s => {
      const lab = document.querySelector(s);
      return {
        saida: lab.querySelector('.lab-saida pre.saida').textContent,
        erro: lab.querySelector('.saida-erro')?.textContent || '',
        injetados: lab.querySelectorAll('.lab-saida img, .lab-saida script, .lab-saida a[href^="javascript"]').length,
        xss: window.__xss,
      };
    }, LIVRE);
    confere(d.saida === `${carga}\n`, `saída alterada: ${d.saida}`);
    confere(d.erro.includes(carga), 'o texto do erro deveria conter a carga como texto');
    confere(d.injetados === 0, 'elementos HTML foram criados a partir da saída');
    confere(d.xss === undefined, `código injetado rodou (window.__xss = ${d.xss})`);
  });

  await passo('código colado não consegue usar a rede nem o armazenamento a partir do Python', async () => {
    await definirCodigo(
      page,
      LIVRE,
      'import js\nfor nome in ["fetch", "XMLHttpRequest", "WebSocket", "indexedDB", "caches", "Worker"]:\n    print(nome, getattr(js, nome, None))\ntry:\n    js.fetch("https://example.com/?vazou=1")\n    print("PEDIU")\nexcept Exception as erro:\n    print("bloqueado")'
    );
    await clicar(page, `${LIVRE} .botao-rodar`);
    await esperarFim(page, LIVRE);
    const saida = await textoDe(page, `${LIVRE} .lab-saida pre.saida`);
    confere(
      saida ===
        'fetch None\nXMLHttpRequest None\nWebSocket None\nindexedDB None\ncaches None\nWorker None\nbloqueado\n',
      `saída: ${JSON.stringify(saida)}`
    );
    confere(registro.externas.length === 0, `requisição externa feita pelo código do aluno: ${registro.externas}`);
  });

  await passo('erro comum explicado em português, com a linha e o link da página do erro', async () => {
    await definirCodigo(page, LIVRE, 'idade = 20\nprint(idadee)');
    await clicar(page, `${LIVRE} .botao-rodar`);
    await esperarFim(page, LIVRE);
    const d = await page.evaluate(s => {
      const lab = document.querySelector(s);
      return {
        cru: lab.querySelector('.saida-erro').textContent,
        caixa: lab.querySelector('.erro-explicado').textContent,
        linha: lab.querySelector('.erro-linha')?.textContent,
        link: lab.querySelector('.erro-explicado a')?.getAttribute('href'),
      };
    }, LIVRE);
    confere(/NameError/.test(d.cru), `traceback: ${d.cru}`);
    confere(/idadee/.test(d.caixa) && d.linha === 'linha 2', `explicação: ${d.caixa} / ${d.linha}`);
    confere(d.link === `${base}/erros-do-python/nameerror/`, `link do erro: ${d.link}`);
  });

  await passo('laço infinito: o botão Parar interrompe na hora e a página continua respondendo', async () => {
    await definirCodigo(page, LIVRE, 'contador = 0\nwhile True:\n    contador = contador + 1');
    await clicar(page, `${LIVRE} .botao-rodar`);
    await page.waitForSelector(`${LIVRE} .botao-parar:not([hidden])`);
    await espera(1200);
    // A aba não pode estar travada: um cálculo simples na página responde enquanto o laço roda no Worker.
    const vivo = await Promise.race([page.evaluate(() => 21 * 2), espera(3000).then(() => 'travou')]);
    confere(vivo === 42, 'a aba travou durante o laço infinito');
    const antes = Date.now();
    await clicar(page, `${LIVRE} .botao-parar`);
    await esperarFim(page, LIVRE, 5000);
    confere(Date.now() - antes < 3000, 'demorou demais para parar');
    confere(
      /interrompido por você/.test(await textoDe(page, `${LIVRE} .lab-saida-extra`)),
      'faltou o aviso de interrupção'
    );
    await definirCodigo(page, LIVRE, 'print("voltei", 2 + 2)');
    await clicar(page, `${LIVRE} .botao-rodar`);
    await esperarFim(page, LIVRE);
    confere(
      (await textoDe(page, `${LIVRE} .lab-saida pre.saida`)) === 'voltei 4\n',
      'o Python não voltou a funcionar depois de parar'
    );
  });

  await passo('laço que imprime sem parar: a saída é cortada e avisada', async () => {
    await definirCodigo(page, LIVRE, 'while True:\n    print("repetindo " * 20)');
    await clicar(page, `${LIVRE} .botao-rodar`);
    await esperarFim(page, LIVRE, 30000);
    confere(/texto demais/.test(await textoDe(page, `${LIVRE} .lab-saida-extra`)), 'faltou o aviso de texto demais');
  });

  if (!RAPIDO) {
    await passo('laço infinito sem clicar em Parar: o tempo limite de 15 s interrompe sozinho', async () => {
      await definirCodigo(page, LIVRE, 'while True:\n    pass');
      const antes = Date.now();
      await clicar(page, `${LIVRE} .botao-rodar`);
      await esperarFim(page, LIVRE, 25000);
      const levou = (Date.now() - antes) / 1000;
      confere(levou >= 14 && levou < 20, `interrompeu em ${levou.toFixed(1)} s`);
      confere(
        /passou de 15 segundos/.test(await textoDe(page, `${LIVRE} .lab-saida-extra`)),
        'faltou o aviso de tempo limite'
      );
    });
  }
}
