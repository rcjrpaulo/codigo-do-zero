// O site inteiro: armazenamento, celular estreito, arquivos de apoio e nenhuma requisição para fora.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { RAIZ, RAPIDO, confere, passo, textoDe } from './apoio.mjs';

export async function conferirSiteInteiro({ page, raiz, config, registro }) {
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
}
