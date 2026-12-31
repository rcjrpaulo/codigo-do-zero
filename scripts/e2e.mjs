#!/usr/bin/env node
// npm run e2e  ->  teste de ponta a ponta em um Chrome de verdade (sem interface), contra dist/ servido debaixo do basePath.
//
// O que ele prova:
//   - a aula abre e o texto aparece mesmo sem JavaScript; o Python só é baixado quando o aluno roda código;
//   - rodar exemplo, errar e acertar exercício, progresso salvo e mantido depois de recarregar;
//   - laço infinito: botão Parar e tempo limite, sem travar a aba;
//   - input() pelo campo Entradas; saída e erros sempre como texto (nada de HTML injetado);
//   - exportar, importar (inclusive arquivo malicioso), certificado e "Apagar meus dados";
//   - NENHUMA requisição sai da própria origem com a configuração padrão, em todas as páginas;
//   - com AdSense/GA4 configurados (build separado), nada do Google carrega antes do aceite.
//
// Variáveis: CHROME (caminho do navegador), PORTA (padrão 8106), PERFIL_CHROME (pasta temporária do perfil),
//            E2E_RAPIDO=1 (pula o teste do tempo limite de 15 s e a varredura de todas as páginas).
import { existsSync, mkdirSync, readFileSync, writeFileSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import puppeteer from 'puppeteer-core';
import { servir } from './servir.mjs';
import { lerConfig } from './lib/config.mjs';

const RAIZ = fileURLToPath(new URL('../', import.meta.url));
const PORTA = Number(process.env.PORTA || 8106);
const RAPIDO = !!process.env.E2E_RAPIDO;
const TMP = join(RAIZ, 'test', '.tmp', 'e2e');
// Perfil novo a cada execução, para o teste começar sempre sem nada guardado no navegador.
const PERFIL = join(process.env.PERFIL_CHROME || join(TMP, 'perfil-chrome'), `execucao-${Date.now()}`);
const DOWNLOADS = join(TMP, 'downloads');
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
  console.error('Chrome não encontrado. Informe o caminho na variável CHROME.');
  process.exit(1);
}
if (!existsSync(join(RAIZ, 'dist', 'index.html'))) {
  console.error('dist/ não existe. Rode "npm run build" antes.');
  process.exit(1);
}
rmSync(TMP, { recursive: true, force: true }); // pasta criada por este próprio script em execuções anteriores
mkdirSync(DOWNLOADS, { recursive: true });

const resultados = [];
const espera = ms => new Promise(r => setTimeout(r, ms));
function confere(condicao, mensagem) {
  if (!condicao) throw new Error(mensagem);
}
async function passo(nome, fn) {
  const inicio = Date.now();
  try {
    await fn();
    resultados.push({ nome, ok: true });
    console.log(`  ok   ${nome} (${((Date.now() - inicio) / 1000).toFixed(1)}s)`);
  } catch (e) {
    resultados.push({ nome, ok: false, erro: e.message });
    console.log(`  FALHOU ${nome}\n         ${String(e.message).split('\n').join('\n         ')}`);
  }
}

/** Abre uma página nova com todos os vigias ligados. */
async function novaPagina(browser, origem, registro, { bloquearExternas = false } = {}) {
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 900 });
  await page.setRequestInterception(true);
  page.on('request', req => {
    const url = req.url();
    if (url.startsWith('data:') || url.startsWith('blob:')) {
      req.continue();
      return;
    }
    registro.todas.push(url);
    if (!url.startsWith(`${origem}/`)) {
      registro.externas.push(url);
      if (bloquearExternas) {
        req.abort();
        return;
      }
    }
    req.continue();
  });
  page.on('console', m => {
    const texto = m.text();
    if (m.type() === 'error' || /Content Security Policy|Refused to/i.test(texto)) {
      if (bloquearExternas && /net::ERR_FAILED|Failed to load resource/.test(texto)) return; // requisição externa abortada de propósito
      if (/pagina-que-nao-existe/.test(m.location()?.url || '')) return; // 404 pedido de propósito pelo teste
      registro.console.push(texto);
    }
  });
  page.on('pageerror', e => registro.console.push(`pageerror: ${e.message}`));
  page.on('dialog', async d => {
    registro.console.push(`diálogo do navegador (${d.type()}): ${d.message()}`);
    await d.dismiss();
  });
  await page.evaluateOnNewDocument(() => {
    window.__csp = [];
    document.addEventListener('securitypolicyviolation', e =>
      window.__csp.push(`${e.violatedDirective} ${e.blockedURI}`)
    );
  });
  return page;
}

const novoRegistro = () => ({ todas: [], externas: [], console: [] });

async function definirCodigo(page, seletor, codigo) {
  await page.$eval(
    `${seletor} .editor-texto`,
    (area, c) => {
      area.value = c;
      area.dispatchEvent(new Event('input', { bubbles: true }));
    },
    codigo
  );
}
async function definirEntradas(page, seletor, texto) {
  await page.$eval(
    `${seletor} .entradas-texto`,
    (area, c) => {
      area.value = c;
    },
    texto
  );
}
async function clicar(page, seletor) {
  await page.$eval(seletor, e => {
    e.scrollIntoView({ block: 'center', behavior: 'instant' });
  });
  await page.click(seletor);
}
/** Espera o fim de uma execução (o botão Rodar volta a ficar habilitado). */
async function esperarFim(page, seletor, tempo = 60000) {
  await page.waitForFunction(
    s => {
      const lab = document.querySelector(s);
      return lab && !lab.classList.contains('lab-rodando');
    },
    { timeout: tempo },
    seletor
  );
}
const textoDe = (page, seletor) => page.$eval(seletor, e => e.textContent);
const guardado = page => page.evaluate(() => JSON.parse(localStorage.getItem('cdz:progresso') || 'null'));

// =====================================================================================
// Cenário 1: configuração padrão (sem anúncios, sem estatísticas)
// =====================================================================================
async function cenarioPadrao(browser) {
  const config = lerConfig(join(RAIZ, 'site.config.json'));
  const base = config.basePath;
  const { servidor, url: raiz } = await servir({ pasta: join(RAIZ, 'dist'), basePath: base, porta: PORTA });
  const origem = `http://localhost:${PORTA}`;
  const registro = novoRegistro();
  console.log(`\nCenário 1: configuração padrão, servido em ${raiz}/`);
  try {
    const cdp = await browser.target().createCDPSession();
    await cdp.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: DOWNLOADS, eventsEnabled: true });
    const page = await novaPagina(browser, origem, registro);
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
        await page.waitForFunction(() =>
          /^1\//.test(document.querySelector('[data-p="exercicios"]')?.textContent || '')
        );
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
      confere(
        await page.$eval('.quiz-pergunta', p => p.classList.contains('errada')),
        'resposta errada não foi marcada'
      );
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

    const LIVRE = '.lab[data-lab="livre"]';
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

    await passo('exercício com laço infinito no Verificar: reprova por tempo, sem travar', async () => {
      await page.goto(`${raiz}/exercicios-de-python-resolvidos/par-ou-impar/`, { waitUntil: 'networkidle0' });
      const S = '[data-exercicio="extra.par-ou-impar"]';
      await page.waitForSelector(`${S} .editor-texto`);
      await definirCodigo(page, S, 'n = int(input())\nwhile True:\n    pass');
      await clicar(page, `${S} .botao-verificar`);
      await page.waitForSelector(`${S} .botao-parar:not([hidden])`);
      await clicar(page, `${S} .botao-parar`);
      await esperarFim(page, S, 8000);
      const p = await guardado(page);
      confere(!p.exercicios['extra.par-ou-impar']?.ok, 'exercício interrompido não pode contar como certo');
    });

    await passo(
      'página de exercício resolvido: digitar de verdade (Tab recua), verificar e marcar como resolvido',
      async () => {
        const S = '[data-exercicio="extra.par-ou-impar"]';
        await definirCodigo(page, S, '');
        await page.focus(`${S} .editor-texto`);
        await page.keyboard.type('n = int(input())\nif n % 2 == 0:\n');
        await page.keyboard.type('print("Par")\n');
        await page.keyboard.press('Backspace');
        await page.keyboard.type('else:\n');
        await page.keyboard.type('print("Ímpar")');
        const digitado = await page.$eval(`${S} .editor-texto`, a => a.value);
        confere(
          digitado === 'n = int(input())\nif n % 2 == 0:\n    print("Par")\nelse:\n    print("Ímpar")',
          `editor com recuo automático: ${JSON.stringify(digitado)}`
        );
        await page.keyboard.press('Tab'); // completa até a próxima coluna múltipla de 4, sem tirar o foco do editor
        confere(
          (await page.$eval(`${S} .editor-texto`, a => a.value)).endsWith('print("Ímpar")  '),
          'Tab deveria completar o recuo até a próxima coluna múltipla de 4'
        );
        confere(
          await page.evaluate(s => document.activeElement === document.querySelector(`${s} .editor-texto`), S),
          'Tab tirou o foco do editor'
        );
        await page.keyboard.press('Backspace');
        await page.keyboard.press('Backspace');
        await clicar(page, `${S} .botao-verificar`);
        await page.waitForFunction(s => document.querySelector(`${s} .resumo-ok`), { timeout: 60000 }, S);
        const p = await guardado(page);
        confere(p.exercicios['extra.par-ou-impar'].ok === true, 'exercício extra não foi salvo');
        await page.goto(`${raiz}/exercicios-de-python-resolvidos/`, { waitUntil: 'networkidle0' });
        await page.waitForSelector('[data-extra="extra.par-ou-impar"].concluida');
      }
    );

    await passo('exercício que lê arquivo: o Rodar já tem o arquivo de um dos testes e avisa o nome', async () => {
      await page.goto(`${raiz}/python/ler-arquivos/`, { waitUntil: 'networkidle0' });
      const S = '[data-exercicio="ler-arquivos.mostrar-o-recado"]';
      await page.waitForSelector(`${S} .editor-texto`);
      confere((await textoDe(page, `${S} .lab-arquivos`)).includes('recado.txt'), 'faltou avisar o nome do arquivo');
      await definirCodigo(page, S, 'with open("recado.txt", encoding="utf-8") as arquivo:\n    print(arquivo.read())');
      await clicar(page, `${S} .botao-rodar`);
      await esperarFim(page, S);
      const saida = await textoDe(page, S);
      confere(saida.includes('Volto às 18h.'), 'o Rodar não achou o arquivo do teste');
      confere(!saida.includes('FileNotFoundError'), 'o Rodar caiu em FileNotFoundError');
    });

    await passo('rascunho do interpretador fica guardado e volta depois de recarregar', async () => {
      await page.goto(`${raiz}/interpretador-python-online/`, { waitUntil: 'networkidle0' });
      await page.waitForSelector(`${LIVRE} .editor-texto`);
      await definirCodigo(page, LIVRE, 'meu_rascunho = "<b>não é html</b>"\nprint(meu_rascunho)');
      await page.reload({ waitUntil: 'networkidle0' });
      await page.waitForSelector(`${LIVRE} .editor-texto`);
      confere(
        (await page.$eval(`${LIVRE} .editor-texto`, a => a.value)).startsWith('meu_rascunho = "<b>não é html</b>"'),
        'rascunho perdido'
      );
      confere((await page.$$(`${LIVRE} b`)).length === 0, 'rascunho virou HTML');
    });

    let exportado = null;
    await passo('exportar progresso: baixa um arquivo JSON só com progresso e rascunhos', async () => {
      await page.goto(`${raiz}/progresso/`, { waitUntil: 'networkidle0' });
      await clicar(page, '[data-exportar]');
      let arquivo = null;
      for (let i = 0; i < 50 && !arquivo; i += 1) {
        await espera(100);
        arquivo = readdirSync(DOWNLOADS).find(f => /^codigo-do-zero-progresso-\d{4}-\d{2}-\d{2}\.json$/.test(f));
      }
      confere(arquivo, 'o arquivo exportado não apareceu');
      exportado = join(DOWNLOADS, arquivo);
      const dados = JSON.parse(readFileSync(exportado, 'utf8'));
      confere(dados.app === 'codigo-do-zero', 'campo app ausente');
      confere(
        JSON.stringify(Object.keys(dados).sort()) === '["app","exportadoEm","progresso","rascunhos"]',
        `chaves do arquivo: ${Object.keys(dados)}`
      );
      confere(
        dados.progresso.exercicios['seu-primeiro-programa.ola-mundo'].ok === true,
        'progresso não está no arquivo'
      );
    });

    await passo('importar arquivo malicioso ou inválido: recusado ou limpo, sem executar nada', async () => {
      const entrada = await page.$('[data-importar]');
      const casos = {
        'nao-e-json.json': ['<script>window.__xss=4</script>', /recusada/],
        'outro-site.json': [JSON.stringify({ app: 'outro', progresso: { v: 1 } }), /recusada/],
        'versao.json': [JSON.stringify({ app: 'codigo-do-zero', progresso: { v: 99 } }), /recusada/],
        'gigante.json': [`{"app":"codigo-do-zero","progresso":{"v":1},"x":"${'A'.repeat(400000)}"}`, /recusada/],
        'hostil.json': [
          '{"app":"codigo-do-zero","progresso":{"v":1,"__proto__":{"poluido":1},"exercicios":{"<img src=x onerror=window.__xss=5>":{"ok":true,"t":1},"__proto__":{"ok":true,"t":1},"constructor.prototype":{"ok":true,"t":1},"aula-x.um":{"ok":true,"t":"<svg onload=window.__xss=6>","em":"javascript:alert(1)"}},"quizzes":{"<script>":"2026-12-30"},"dias":["<img src=x onerror=window.__xss=7>"],"ultima":"javascript:window.__xss=8"},"rascunhos":{"__proto__":"x","<img>":"y"}}',
          /Importação concluída: 1 exercício no arquivo\. \d+ itens inválidos foram ignorados/,
        ],
      };
      for (const [nome, [conteudo, esperado]] of Object.entries(casos)) {
        const caminho = join(TMP, nome);
        writeFileSync(caminho, conteudo);
        await page.$eval('[data-status-arquivo]', s => {
          s.textContent = '';
        });
        await entrada.uploadFile(caminho);
        await page.waitForFunction(() => document.querySelector('[data-status-arquivo]').textContent !== '', {
          timeout: 5000,
        });
        const status = await textoDe(page, '[data-status-arquivo]');
        confere(esperado.test(status), `${nome}: status "${status}"`);
      }
      const d = await page.evaluate(() => ({
        xss: window.__xss,
        poluido: {}.poluido,
        imgs: document.querySelectorAll('main img, main svg, main script:not([type])').length,
        chaves: Object.keys(JSON.parse(localStorage.getItem('cdz:progresso')).exercicios).sort(),
        todas: Object.keys(localStorage),
      }));
      confere(d.xss === undefined, `código injetado rodou (window.__xss = ${d.xss})`);
      confere(d.poluido === undefined, 'protótipo poluído');
      confere(d.imgs === 0, 'HTML injetado na página de progresso');
      confere(
        JSON.stringify(d.chaves) === '["aula-x.um","extra.par-ou-impar","seu-primeiro-programa.ola-mundo"]',
        `exercícios guardados: ${d.chaves}`
      );
      confere(
        d.todas.every(k => k.startsWith('cdz:')),
        `chave fora do prefixo: ${d.todas}`
      );
    });

    await passo('certificado bloqueado enquanto o curso não está completo', async () => {
      await page.goto(`${raiz}/certificado/`, { waitUntil: 'networkidle0' });
      await page.waitForFunction(() =>
        /Você concluiu \d+ de \d+ aulas/.test(document.querySelector('[data-cert="estado"]').textContent)
      );
      confere(await page.$eval('[data-cert="form"]', f => f.hidden), 'formulário do certificado visível antes da hora');
    });

    await passo('apagar meus dados: remove só as chaves deste site (prefixo cdz:)', async () => {
      await page.goto(`${raiz}/privacidade/`, { waitUntil: 'networkidle0' });
      await page.evaluate(() => {
        localStorage.setItem('outro-site:carrinho', '3 itens');
        localStorage.setItem('tema', 'escuro');
      });
      const antes = await page.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith('cdz:')).length);
      confere(antes >= 3, `esperava chaves do site antes de apagar, havia ${antes}`);
      await clicar(page, '[data-apagar]');
      await page.waitForSelector('[data-confirmar]:not([hidden])');
      await clicar(page, '[data-apagar-sim]');
      await page.waitForFunction(() => /foi apagado/.test(document.querySelector('[data-apagar-status]').textContent));
      const depois = await page.evaluate(() => Object.keys(localStorage).sort());
      confere(JSON.stringify(depois) === '["outro-site:carrinho","tema"]', `chaves depois de apagar: ${depois}`);
      await page.evaluate(() => {
        localStorage.removeItem('outro-site:carrinho');
        localStorage.removeItem('tema');
      });
      await page.goto(`${raiz}/python/`, { waitUntil: 'networkidle0' });
      confere(
        (await page.$$('[data-aula].iniciada, [data-aula].concluida')).length === 0,
        'o mapa ainda mostra progresso depois de apagar'
      );
    });

    await passo('importar o arquivo exportado devolve o progresso', async () => {
      await page.goto(`${raiz}/progresso/`, { waitUntil: 'networkidle0' });
      const entrada = await page.$('[data-importar]');
      await entrada.uploadFile(exportado);
      await page.waitForFunction(() =>
        /Importação concluída/.test(document.querySelector('[data-status-arquivo]').textContent)
      );
      await page.waitForFunction(() => /^1\//.test(document.querySelector('[data-p="exercicios"]').textContent));
      const p = await guardado(page);
      confere(
        p.exercicios['seu-primeiro-programa.ola-mundo'].ok && p.exercicios['extra.par-ou-impar'].ok,
        'progresso importado incompleto'
      );
      confere(/Você resolveu 1 de/.test(await textoDe(page, '[data-p="extras"]')), 'extras resolvidos não aparecem');
    });

    await passo(
      'certificado: liberado com o curso completo, gerado no navegador, nome tratado como texto, nada na URL',
      async () => {
        await page.goto(`${raiz}/certificado/`, { waitUntil: 'networkidle0' });
        // Monta um progresso completo a partir do mapa do curso (como se o aluno tivesse resolvido tudo).
        await page.evaluate(async () => {
          const mapa = await (await fetch(`${document.documentElement.dataset.ativos}dados/curso.json`)).json();
          const exercicios = {};
          for (const m of mapa.modulos)
            for (const a of m.aulas)
              if (a.publicada) for (const id of a.exercicios) exercicios[id] = { ok: true, t: 1, em: '2026-12-29' };
          localStorage.setItem(
            'cdz:progresso',
            JSON.stringify({ v: 1, exercicios, quizzes: {}, dias: ['2026-12-28', '2026-12-29'], ultima: null })
          );
        });
        await page.reload({ waitUntil: 'networkidle0' });
        await page.waitForSelector('[data-cert="form"]:not([hidden])');
        await page.type('#cert-nome', '<img src=x onerror=window.__xss=9> Maria   da Silva');
        registro.todas.length = 0;
        await clicar(page, '[data-cert="form"] button[type="submit"]');
        await page.waitForSelector('[data-cert="resultado"]:not([hidden])');
        const d = await page.evaluate(() => {
          const img = document.querySelector('[data-cert="imagem"]');
          return {
            src: img.src.slice(0, 22),
            tamanho: img.src.length,
            alt: img.alt,
            largura: img.naturalWidth,
            url: location.href,
            xss: window.__xss,
            nome: localStorage.getItem('cdz:nome'),
            imgs: document.querySelectorAll('main img').length,
          };
        });
        confere(
          d.src === 'data:image/png;base64,' && d.tamanho > 20000,
          `imagem do certificado: ${d.src} (${d.tamanho})`
        );
        // Guarda o certificado e uma captura da página em test/.tmp/e2e/ para conferência visual.
        writeFileSync(
          join(TMP, 'certificado.png'),
          Buffer.from((await page.$eval('[data-cert="imagem"]', i => i.src)).split(',')[1], 'base64')
        );
        await page.screenshot({ path: join(TMP, 'pagina-certificado.png') });
        confere(d.nome === 'img src=x onerror=window.__xss=9 Maria da Silva', `nome guardado: ${d.nome}`);
        confere(
          d.alt.includes('Maria da Silva') && /horas/.test(d.alt) && /sem vínculo com o MEC/.test(d.alt),
          `alt: ${d.alt}`
        );
        confere(d.xss === undefined && d.imgs === 1, 'o nome digitado virou HTML');
        confere(d.url === `${raiz}/certificado/`, `a URL mudou: ${d.url}`);
        confere(registro.todas.length === 0, `gerar o certificado fez requisições: ${registro.todas}`);
        const texto = await textoDe(page, 'main');
        for (const trecho of [
          'curso livre',
          'emitido pelo próprio',
          'vínculo com o MEC',
          'não tem verificação por servidor',
          'estimativa',
        ])
          confere(texto.includes(trecho), `faltou o aviso "${trecho}" na página do certificado`);
        const compartilhar = await page.$eval('[data-pagina-certificado]', e => e.dataset.urlCurso);
        confere(
          /\/python\/$/.test(compartilhar) && !/[?#]/.test(compartilhar),
          `link de compartilhar: ${compartilhar}`
        );
        // O Chrome sem interface segura o segundo download automático da mesma página; por isso aqui o teste
        // observa o que o botão entrega (nome do arquivo e conteúdo), em vez de esperar o arquivo no disco.
        await page.evaluate(() => {
          window.__baixado = null;
          const criar = URL.createObjectURL.bind(URL);
          URL.createObjectURL = blob => {
            window.__blob = blob;
            return criar(blob);
          };
          HTMLAnchorElement.prototype.click = function clique() {
            window.__baixado = { nome: this.download, href: this.href.slice(0, 5) };
          };
        });
        await clicar(page, '[data-cert="baixar"]');
        const b = await page.evaluate(async () => {
          const bytes = new Uint8Array(await window.__blob.arrayBuffer());
          return {
            ...window.__baixado,
            tipo: window.__blob.type,
            tamanho: bytes.length,
            assinatura: String.fromCharCode(...bytes.slice(1, 4)),
          };
        });
        confere(
          b.nome === 'certificado-python-do-zero.png' && b.href === 'blob:',
          `download do certificado: ${JSON.stringify(b)}`
        );
        confere(
          b.tipo === 'image/png' && b.assinatura === 'PNG' && b.tamanho > 20000,
          `conteúdo do certificado: ${JSON.stringify(b)}`
        );
      }
    );

    await passo('nenhum service worker registrado e todas as chaves do site usam o prefixo cdz:', async () => {
      const d = await page.evaluate(async () => ({
        sw: 'serviceWorker' in navigator ? (await navigator.serviceWorker.getRegistrations()).length : 0,
        chaves: Object.keys(localStorage),
        sessao: Object.keys(sessionStorage),
        cookies: document.cookie,
        bancos: indexedDB.databases ? (await indexedDB.databases()).map(b => b.name) : [],
      }));
      confere(d.sw === 0, 'há service worker registrado');
      confere(d.chaves.length > 0 && d.chaves.every(k => k.startsWith('cdz:')), `chaves: ${d.chaves}`);
      confere(d.sessao.length === 0 && d.cookies === '', `sessionStorage/cookies em uso: ${d.sessao} / ${d.cookies}`);
      confere(d.bancos.length === 0, `IndexedDB em uso: ${d.bancos}`);
    });

    const sitemap = readFileSync(join(RAIZ, 'dist', 'sitemap.xml'), 'utf8');
    const todas = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1].replace(config.baseUrl, raiz));
    const amostra = RAPIDO ? todas.filter((_, i) => i % 12 === 0) : todas;

    await passo(`celular estreito (320 px): nenhuma página rola para o lado (${amostra.length} páginas)`, async () => {
      await page.setViewport({ width: 320, height: 640, isMobile: true, hasTouch: true });
      const largas = [];
      for (const u of [...amostra, `${raiz}/certificado/`, `${raiz}/progresso/`, `${raiz}/pagina-que-nao-existe/`]) {
        await page.goto(u, { waitUntil: 'load' });
        const w = await page.evaluate(() => document.documentElement.scrollWidth);
        if (w > 320) largas.push(`${u.replace(raiz, '')} (${w}px)`);
      }
      await page.setViewport({ width: 1280, height: 900 });
      confere(largas.length === 0, `páginas com rolagem horizontal:\n${largas.join('\n')}`);
    });

    await passo('página 404 e arquivos de apoio respondem como esperado', async () => {
      const r404 = await page.goto(`${raiz}/pagina-que-nao-existe/`, { waitUntil: 'load' });
      confere(
        r404.status() === 404 && /não encontrada|não existe/i.test(await textoDe(page, 'main')),
        'página 404 inesperada'
      );
      await page.goto(`${raiz}/`, { waitUntil: 'load' });
      for (const arquivo of [
        'robots.txt',
        'sitemap.xml',
        'manifest.webmanifest',
        'favicon.svg',
        'favicon.ico',
        'og.png',
        'icone-192.png',
      ]) {
        const status = await page.evaluate(async u => (await fetch(u)).status, `${raiz}/${arquivo}`);
        confere(status === 200, `${arquivo}: ${status}`);
      }
    });

    await passo(
      `NENHUMA requisição saiu da origem e nenhuma violação de CSP em todo o cenário (${registro.todas.length}+ requisições vistas)`,
      async () => {
        await page.goto(`${raiz}/`, { waitUntil: 'networkidle0' });
        const csp = await page.evaluate(() => window.__csp);
        confere(
          registro.externas.length === 0,
          `requisições para fora da origem:\n${[...new Set(registro.externas)].join('\n')}`
        );
        confere(csp.length === 0, `violações de CSP: ${csp}`);
        confere(registro.console.length === 0, `erros no console:\n${[...new Set(registro.console)].join('\n')}`);
      }
    );

    await page.close();
  } finally {
    servidor.closeAllConnections();
    await new Promise(r => servidor.close(r));
  }
}

// =====================================================================================
// Cenário 2: AdSense e GA4 configurados (build separado) -> nada carrega antes do aceite
// =====================================================================================
async function cenarioConsentimento(browser) {
  const configPadrao = JSON.parse(readFileSync(join(RAIZ, 'site.config.json'), 'utf8'));
  const arquivoConfig = join(TMP, 'config-consentimento.json');
  writeFileSync(
    arquivoConfig,
    JSON.stringify({
      ...configPadrao,
      emailContato: 'contato@example.com',
      adsenseClient: 'ca-pub-0000000000000000',
      adsenseSlots: { conteudo: '1234567890' },
      ga4Id: 'G-TESTE00000',
      pixChave: 'contato@example.com',
      afiliados: {
        livro: { rotulo: 'Livro de exemplo', url: 'https://example.com/livro?ref=teste', descricao: 'Exemplo.' },
      },
    })
  );
  console.log('\nCenário 2: build com AdSense e GA4 de mentira (dist-e2e/), para testar o consentimento');
  const build = spawnSync(process.execPath, [join(RAIZ, 'scripts', 'build.mjs')], {
    env: { ...process.env, SITE_CONFIG: arquivoConfig, SAIDA: 'dist-e2e' },
    encoding: 'utf8',
  });
  if (build.status !== 0) {
    resultados.push({ nome: 'build com monetização ligada', ok: false, erro: build.stdout + build.stderr });
    console.log(build.stdout + build.stderr);
    return;
  }
  const check = spawnSync(process.execPath, [join(RAIZ, 'scripts', 'check.mjs')], {
    env: { ...process.env, SITE_CONFIG: arquivoConfig, SAIDA: 'dist-e2e' },
    encoding: 'utf8',
  });
  await passo(
    'build com monetização ligada passa no check (CSP com Google só neste build, security.txt presente)',
    async () => {
      confere(check.status === 0, check.stdout + check.stderr);
      confere(existsSync(join(RAIZ, 'dist-e2e', '.well-known', 'security.txt')), 'security.txt ausente');
    }
  );

  const base = configPadrao.basePath;
  const { servidor, url: raiz } = await servir({ pasta: join(RAIZ, 'dist-e2e'), basePath: base, porta: PORTA });
  const origem = `http://localhost:${PORTA}`;
  const registro = novoRegistro();
  const google = trecho => registro.externas.filter(u => u.includes(trecho));
  try {
    const page = await novaPagina(browser, origem, registro, { bloquearExternas: true });
    const AULA = `${raiz}/python/seu-primeiro-programa/`;

    await passo('primeira visita: aviso aparece, nada do Google é pedido, nenhuma caixa vem marcada', async () => {
      await page.goto(AULA, { waitUntil: 'networkidle0' });
      await page.waitForSelector('.consentimento');
      const d = await page.evaluate(() => ({
        botoes: [...document.querySelectorAll('.consentimento-botoes button')].map(b => b.textContent),
        larguras: [...document.querySelectorAll('.consentimento-botoes button')]
          .slice(0, 2)
          .map(b => Math.round(b.getBoundingClientRect().width)),
        classes: [...document.querySelectorAll('.consentimento-botoes button')].slice(0, 2).map(b => b.className),
        marcadas: document.querySelectorAll('.consentimento input:checked').length,
        caixas: document.querySelectorAll('.consentimento input[type="checkbox"]').length,
        anuncioVisivel: [...document.querySelectorAll('.ad-slot')].some(a => !a.hidden),
        espacos: document.querySelectorAll('.ad-slot').length,
        consent: JSON.stringify(Array.from(window.dataLayer[0])),
        scripts: [...document.scripts].filter(s => /google/.test(s.src)).length,
        guardado: localStorage.getItem('cdz:consentimento'),
        cookies: document.cookie,
      }));
      confere(JSON.stringify(d.botoes) === '["Recusar tudo","Aceitar tudo","Escolher"]', `botões: ${d.botoes}`);
      confere(
        d.larguras[0] === d.larguras[1] && d.classes[0] === d.classes[1],
        `recusar e aceitar precisam ter o mesmo destaque: ${d.larguras} ${d.classes}`
      );
      confere(d.caixas === 2 && d.marcadas === 0, `caixas: ${d.caixas}, marcadas: ${d.marcadas}`);
      confere(d.espacos >= 1 && !d.anuncioVisivel, 'espaço de anúncio visível antes do aceite');
      confere(
        d.consent ===
          '["consent","default",{"ad_storage":"denied","ad_user_data":"denied","ad_personalization":"denied","analytics_storage":"denied"}]',
        `Consent Mode padrão: ${d.consent}`
      );
      confere(
        d.scripts === 0 && d.guardado === null && d.cookies === '',
        'algo foi carregado ou gravado antes da escolha'
      );
      confere(registro.externas.length === 0, `requisições externas antes do aceite: ${registro.externas}`);
      // No celular: o aviso cabe inteiro na tela e não cobre a página toda.
      await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
      await page.reload({ waitUntil: 'networkidle0' });
      await page.waitForSelector('.consentimento');
      await page.screenshot({ path: join(TMP, 'consentimento-celular.png') });
      const cel = await page.evaluate(() => {
        const r = document.querySelector('.consentimento').getBoundingClientRect();
        return {
          largura: document.documentElement.scrollWidth,
          topo: Math.round(r.top),
          base: Math.round(r.bottom),
          esquerda: Math.round(r.left),
          direita: Math.round(r.right),
          altura: Math.round(r.height),
        };
      });
      await page.setViewport({ width: 1280, height: 900 });
      await page.reload({ waitUntil: 'networkidle0' });
      await page.waitForSelector('.consentimento');
      confere(
        cel.largura <= 390 && cel.esquerda >= 0 && cel.direita <= 390 && cel.topo >= 0 && cel.base <= 844,
        `aviso fora da tela do celular: ${JSON.stringify(cel)}`
      );
      confere(cel.altura < 844 * 0.6, `o aviso cobre mais da metade da tela do celular: ${JSON.stringify(cel)}`);
      confere(registro.externas.length === 0, `requisições externas antes do aceite: ${registro.externas}`);
    });

    await passo('o aviso não impede de estudar: dá para rodar código sem responder', async () => {
      await clicar(page, '.lab[data-lab="exemplo"] .botao-rodar');
      await page.waitForFunction(
        () =>
          document
            .querySelector('.lab[data-lab="exemplo"] .lab-saida:not([data-estatica]) pre.saida')
            ?.textContent.includes('Olá, mundo!'),
        { timeout: 90000 }
      );
      confere(registro.externas.length === 0, `requisições externas: ${registro.externas}`);
    });

    await passo('recusar tudo: um clique, aviso some, nada do Google carrega, nem depois de recarregar', async () => {
      await page.evaluate(() => document.querySelector('.consentimento-botoes button').click());
      await page.waitForFunction(() => !document.querySelector('.consentimento'));
      const c = await page.evaluate(() => JSON.parse(localStorage.getItem('cdz:consentimento')));
      confere(c.anuncios === false && c.estatisticas === false, `escolha guardada: ${JSON.stringify(c)}`);
      await page.reload({ waitUntil: 'networkidle0' });
      await page.goto(`${raiz}/`, { waitUntil: 'networkidle0' });
      confere((await page.$('.consentimento')) === null, 'o aviso voltou depois de recusar');
      confere(registro.externas.length === 0, `requisições externas depois de recusar: ${registro.externas}`);
      confere((await page.evaluate(() => document.cookie)) === '', 'cookie gravado depois de recusar');
    });

    await passo(
      'rodapé "Preferências de privacidade" reabre; escolher só Estatísticas carrega só o Analytics',
      async () => {
        await clicar(page, '[data-abrir-consentimento]');
        await page.waitForSelector('.consentimento');
        await page.evaluate(() =>
          [...document.querySelectorAll('.consentimento-botoes button')].find(b => b.textContent === 'Escolher').click()
        );
        await page.waitForSelector('.consentimento-opcoes:not([hidden])');
        confere(
          (await page.$$eval('.consentimento input:checked', l => l.length)) === 0,
          'caixa marcada sem o usuário pedir'
        );
        await page.evaluate(() => {
          document.querySelectorAll('.consentimento input[type="checkbox"]')[1].click();
          [...document.querySelectorAll('.consentimento-botoes button')]
            .find(b => b.textContent === 'Salvar escolhas')
            .click();
        });
        await page.waitForFunction(() => !document.querySelector('.consentimento'));
        await espera(500);
        confere(
          google('googletagmanager.com/gtag/js?id=G-TESTE00000').length === 1,
          `Analytics deveria ter sido pedido uma vez: ${registro.externas}`
        );
        confere(google('googlesyndication').length === 0, 'AdSense carregou sem aceite de anúncios');
        const d = await page.evaluate(() => ({
          anuncio: [...document.querySelectorAll('.ad-slot')].some(a => !a.hidden),
          atualizacao: JSON.stringify(
            window.dataLayer
              .filter(x => x[0] === 'consent')
              .map(x => Array.from(x))
              .pop()
          ),
        }));
        confere(!d.anuncio, 'espaço de anúncio visível sem aceite de anúncios');
        confere(
          d.atualizacao.includes('"analytics_storage":"granted"') && d.atualizacao.includes('"ad_storage":"denied"'),
          `Consent Mode depois da escolha: ${d.atualizacao}`
        );
      }
    );

    await passo('aceitar tudo: AdSense carrega, sempre com anúncios não personalizados', async () => {
      await page.goto(AULA, { waitUntil: 'networkidle0' });
      await clicar(page, '[data-abrir-consentimento]');
      await page.waitForSelector('.consentimento');
      await page.evaluate(() =>
        [...document.querySelectorAll('.consentimento-botoes button')]
          .find(b => b.textContent === 'Aceitar tudo')
          .click()
      );
      await page.waitForFunction(() => !document.querySelector('.consentimento'));
      await espera(500);
      confere(
        google('pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-0000000000000000').length >= 1,
        `AdSense não foi pedido: ${registro.externas}`
      );
      const d = await page.evaluate(() => ({
        npa: window.adsbygoogle.requestNonPersonalizedAds,
        consent: JSON.stringify(
          window.dataLayer
            .filter(x => x[0] === 'consent')
            .map(x => Array.from(x))
            .pop()
        ),
        visivel: [...document.querySelectorAll('.ad-slot')].some(a => !a.hidden),
      }));
      confere(d.npa === 1, 'requestNonPersonalizedAds deveria ser 1');
      confere(
        d.consent.includes('"ad_personalization":"denied"') && d.consent.includes('"ad_storage":"granted"'),
        `Consent Mode depois de aceitar: ${d.consent}`
      );
      confere(d.visivel, 'espaço de anúncio continua escondido depois do aceite');
    });

    await passo('retirar o consentimento: volta a não carregar nada do Google', async () => {
      await clicar(page, '[data-abrir-consentimento]');
      await page.waitForSelector('.consentimento');
      await Promise.all([
        page.waitForNavigation({ waitUntil: 'networkidle0' }),
        page.evaluate(() => document.querySelector('.consentimento-botoes button').click()),
      ]);
      registro.externas.length = 0;
      await page.goto(`${raiz}/python/`, { waitUntil: 'networkidle0' });
      confere(
        registro.externas.length === 0,
        `requisições externas depois de retirar o consentimento: ${registro.externas}`
      );
    });

    await passo('links de afiliado identificados e com rel="sponsored"; Pix só com a chave configurada', async () => {
      await page.goto(`${raiz}/guias/`, { waitUntil: 'load' });
      const html = await page.content();
      const afiliado = /<a [^>]*href="https:\/\/example\.com\/livro\?ref=teste"[^>]*>/.exec(html);
      const pagina = afiliado ? html : await (await page.goto(`${raiz}/sobre/`, { waitUntil: 'load' })).text();
      const link = /<a [^>]*href="https:\/\/example\.com\/livro\?ref=teste"[^>]*>/.exec(pagina);
      confere(link, 'link de afiliado configurado não apareceu em /guias/ nem em /sobre/');
      confere(
        /rel="[^"]*sponsored[^"]*"/.test(link[0]) && /noopener/.test(link[0]) && /noreferrer/.test(link[0]),
        `rel do afiliado: ${link[0]}`
      );
      confere(/link de afiliado/i.test(pagina), 'faltou o rótulo "link de afiliado"');
      const sobre = await (await page.goto(`${raiz}/sobre/`, { waitUntil: 'load' })).text();
      confere(
        /Apoie o projeto/.test(sobre) ||
          /Apoie o projeto/.test(await (await page.goto(`${raiz}/`, { waitUntil: 'load' })).text()),
        'bloco do Pix não apareceu com a chave configurada'
      );
    });

    await passo('nenhuma violação de CSP nem erro de console no cenário com consentimento', async () => {
      confere(registro.console.length === 0, `console:\n${[...new Set(registro.console)].join('\n')}`);
    });
    await page.close();
  } finally {
    servidor.closeAllConnections();
    await new Promise(r => servidor.close(r));
  }
}

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  userDataDir: PERFIL,
  args: ['--disable-gpu', '--no-first-run', '--no-default-browser-check', ...(process.env.CI ? ['--no-sandbox'] : [])],
});
try {
  await cenarioPadrao(browser);
  await cenarioConsentimento(browser);
} finally {
  await browser.close();
}

const falhas = resultados.filter(r => !r.ok);
console.log(`\ne2e: ${resultados.length - falhas.length} de ${resultados.length} verificações passaram.`);
if (falhas.length) {
  for (const f of falhas) console.log(`- ${f.nome}: ${f.erro}`);
  process.exit(1);
}
