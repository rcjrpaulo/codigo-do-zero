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
import { existsSync, mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import puppeteer from 'puppeteer-core';
import { DOWNLOADS, RAIZ, TMP, comSiteAberto, resultados } from './e2e/apoio.mjs';
import { conferirAula } from './e2e/aula.mjs';
import { conferirCertificado } from './e2e/certificado.mjs';
import { conferirConsentimento, gerarSiteComConsentimento } from './e2e/consentimento.mjs';
import { conferirDados } from './e2e/dados.mjs';
import { conferirExercicios } from './e2e/exercicios.mjs';
import { conferirInterpretador } from './e2e/interpretador.mjs';
import { conferirSiteInteiro } from './e2e/varredura.mjs';
import { lerConfig } from './lib/config.mjs';

// Perfil novo a cada execução, para o teste começar sempre sem nada guardado no navegador.
const PERFIL = join(process.env.PERFIL_CHROME || join(TMP, 'perfil-chrome'), `execucao-${Date.now()}`);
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

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  userDataDir: PERFIL,
  args: ['--disable-gpu', '--no-first-run', '--no-default-browser-check', ...(process.env.CI ? ['--no-sandbox'] : [])],
});
const config = lerConfig(join(RAIZ, 'site.config.json'));
try {
  const cdp = await browser.target().createCDPSession();
  await cdp.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: DOWNLOADS, eventsEnabled: true });

  // Os passos de um cenário dependem dos anteriores: o progresso feito na aula é o exportado e apagado depois.
  console.log('\nCenário 1: configuração padrão (dist/), sem anúncios nem estatísticas');
  await comSiteAberto(browser, { pasta: 'dist', config }, async cenario => {
    await conferirAula(cenario);
    await conferirInterpretador(cenario);
    await conferirExercicios(cenario);
    await conferirDados(cenario);
    await conferirCertificado(cenario);
    await conferirSiteInteiro(cenario);
  });

  console.log('\nCenário 2: build com AdSense e GA4 de mentira (dist-e2e/), para testar o consentimento');
  if (await gerarSiteComConsentimento())
    await comSiteAberto(browser, { pasta: 'dist-e2e', config, bloquearExternas: true }, conferirConsentimento);
} finally {
  await browser.close();
}

const falhas = resultados.filter(r => !r.ok);
console.log(`\ne2e: ${resultados.length - falhas.length} de ${resultados.length} verificações passaram.`);
if (falhas.length) {
  for (const f of falhas) console.log(`- ${f.nome}: ${f.erro}`);
  process.exit(1);
}
