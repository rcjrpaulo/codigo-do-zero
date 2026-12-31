// O que os passos do e2e usam: pastas, anotação dos resultados, página com vigias e ações do aluno.
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { servir } from '../servir.mjs';

export const RAIZ = fileURLToPath(new URL('../../', import.meta.url));
export const TMP = join(RAIZ, 'test', '.tmp', 'e2e');
export const DOWNLOADS = join(TMP, 'downloads');
export const RAPIDO = !!process.env.E2E_RAPIDO;
const PORTA = Number(process.env.PORTA || 8106);

/** O interpretador livre, na página dele. */
export const LIVRE = '.lab[data-lab="livre"]';

export const resultados = [];
export const espera = ms => new Promise(r => setTimeout(r, ms));

export function confere(condicao, mensagem) {
  if (!condicao) throw new Error(mensagem);
}

export function anotarFalha(nome, erro) {
  resultados.push({ nome, ok: false, erro });
  console.log(`  FALHOU ${nome}\n         ${String(erro).split('\n').join('\n         ')}`);
}

/** Um passo que falha é anotado e o e2e segue: assim uma execução mostra tudo o que quebrou. */
export async function passo(nome, fn) {
  const inicio = Date.now();
  try {
    await fn();
    resultados.push({ nome, ok: true });
    console.log(`  ok   ${nome} (${((Date.now() - inicio) / 1000).toFixed(1)}s)`);
  } catch (e) {
    anotarFalha(nome, e.message);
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

/** Serve `pasta` debaixo do basePath, abre uma página vigiada, entrega para `passos` e fecha tudo no fim. */
export async function comSiteAberto(browser, { pasta, config, bloquearExternas }, passos) {
  const base = config.basePath;
  const { servidor, url: raiz } = await servir({ pasta: join(RAIZ, pasta), basePath: base, porta: PORTA });
  const registro = { todas: [], externas: [], console: [] };
  try {
    const page = await novaPagina(browser, `http://localhost:${PORTA}`, registro, { bloquearExternas });
    await passos({ page, raiz, base, config, registro });
    await page.close();
  } finally {
    servidor.closeAllConnections();
    await new Promise(r => servidor.close(r));
  }
}

export async function definirCodigo(page, seletor, codigo) {
  await page.$eval(
    `${seletor} .editor-texto`,
    (area, c) => {
      area.value = c;
      area.dispatchEvent(new Event('input', { bubbles: true }));
    },
    codigo
  );
}
export async function definirEntradas(page, seletor, texto) {
  await page.$eval(
    `${seletor} .entradas-texto`,
    (area, c) => {
      area.value = c;
    },
    texto
  );
}
export async function clicar(page, seletor) {
  await page.$eval(seletor, e => {
    e.scrollIntoView({ block: 'center', behavior: 'instant' });
  });
  await page.click(seletor);
}
/** Espera o fim de uma execução (o botão Rodar volta a ficar habilitado). */
export async function esperarFim(page, seletor, tempo = 60000) {
  await page.waitForFunction(
    s => {
      const lab = document.querySelector(s);
      return lab && !lab.classList.contains('lab-rodando');
    },
    { timeout: tempo },
    seletor
  );
}
export const textoDe = (page, seletor) => page.$eval(seletor, e => e.textContent);
export const guardado = page => page.evaluate(() => JSON.parse(localStorage.getItem('cdz:progresso') || 'null'));
