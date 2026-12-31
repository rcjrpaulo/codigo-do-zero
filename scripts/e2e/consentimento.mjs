// Com AdSense e GA4 configurados (build separado), nada do Google carrega antes do aceite.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { RAIZ, TMP, anotarFalha, clicar, confere, espera, passo } from './apoio.mjs';

/** Gera e confere dist-e2e/ com contas de mentira. Devolve false se o build falhou. */
export async function gerarSiteComConsentimento() {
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
  const build = spawnSync(process.execPath, [join(RAIZ, 'scripts', 'build.mjs')], {
    env: { ...process.env, SITE_CONFIG: arquivoConfig, SAIDA: 'dist-e2e' },
    encoding: 'utf8',
  });
  if (build.status !== 0) {
    anotarFalha('build com monetização ligada', build.stdout + build.stderr);
    return false;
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
  return true;
}

export async function conferirConsentimento({ page, raiz, registro }) {
  const google = trecho => registro.externas.filter(u => u.includes(trecho));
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
      [...document.querySelectorAll('.consentimento-botoes button')].find(b => b.textContent === 'Aceitar tudo').click()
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
}
