// LGPD: nada de terceiros antes do aceite, recusar é tão fácil quanto aceitar e dá para voltar atrás.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirPagina } from './apoio/navegador.mjs';
import { construir, LIGADO } from './apoio/mini-site.mjs';

const site = construir('consentimento', { config: LIGADO });
assert.equal(site.codigo, 0, site.texto);
const GUIAS = site.pagina('guias');
const escolha = (anuncios, estatisticas) => ({
  'cdz:consentimento': JSON.stringify({ v: 1, anuncios, estatisticas, em: '' }),
});

async function abrir(html = GUIAS, op) {
  const pg = abrirPagina(html, op);
  (await pg.importar('consentimento.js')).iniciar();
  pg.botao = nome => pg.$$('.consentimento button').find(b => b.textContent === nome);
  pg.consentido = () => [...pg.window.dataLayer].filter(x => x[0] === 'consent').at(-1)[2];
  return pg;
}
const NEGADO = {
  ad_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied',
  analytics_storage: 'denied',
};

test('primeira visita: pergunta, não carrega nada de terceiros e não deixa caixa pré-marcada', async () => {
  const pg = await abrir();
  assert.deepEqual(pg.scriptsExternos(), []);
  assert.deepEqual(pg.consentido(), NEGADO);
  const painel = pg.$('.consentimento');
  assert.equal(painel.getAttribute('role'), 'dialog');
  assert.match(
    painel.textContent,
    /mostrar anúncios \(que mantêm o site gratuito\) e saber quais páginas são mais usadas/
  );
  assert.equal(painel.querySelector('a').getAttribute('href'), '/codigo-do-zero/privacidade/');
  assert.deepEqual(
    pg.$$('.consentimento input').map(i => i.checked),
    [false, false]
  );
  assert.equal(
    pg.botao('Recusar tudo').className,
    pg.botao('Aceitar tudo').className,
    'recusar tem o mesmo destaque de aceitar'
  );
});

test('recusar: nada carrega e a escolha fica guardada para a próxima visita', async () => {
  const pg = await abrir();
  pg.clicar(pg.botao('Recusar tudo'));
  assert.equal(pg.$('.consentimento'), null);
  assert.deepEqual(pg.scriptsExternos(), []);
  assert.deepEqual(pg.consentido(), NEGADO);
  const volta = await abrir(GUIAS, { guardado: escolha(false, false) });
  assert.equal(volta.$('.consentimento'), null, 'não pergunta de novo');
  assert.deepEqual(volta.scriptsExternos(), []);
  assert.equal(volta.$('.ad-slot').hidden, true);
});

test('aceitar tudo: carrega os dois serviços uma vez só, com anúncio não personalizado', async () => {
  const pg = await abrir();
  pg.clicar(pg.botao('Aceitar tudo'));
  assert.deepEqual(pg.scriptsExternos(), [
    'https://www.googletagmanager.com/gtag/js?id=G-ABCDE12345',
    'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1234567890123456',
  ]);
  assert.deepEqual(pg.consentido(), {
    ad_storage: 'granted',
    ad_user_data: 'granted',
    ad_personalization: 'denied',
    analytics_storage: 'granted',
  });
  assert.equal(pg.window.adsbygoogle.requestNonPersonalizedAds, 1);
  const anuncio = pg.$('.ad-slot ins.adsbygoogle');
  assert.deepEqual([anuncio.dataset.adClient, anuncio.dataset.adSlot], ['ca-pub-1234567890123456', '1234567890']);
  assert.equal(pg.$('.ad-slot').hidden, false);
  pg.clicar('[data-abrir-consentimento]');
  assert.deepEqual(
    pg.$$('.consentimento input').map(i => i.checked),
    [true, true],
    'reabrir mostra a escolha feita'
  );
  pg.clicar(pg.botao('Aceitar tudo'));
  assert.equal(pg.scriptsExternos().length, 2);
  assert.equal(pg.recargas, 0);
});

test('escolher: dá para aceitar só estatísticas', async () => {
  const pg = await abrir();
  pg.clicar(pg.botao('Escolher'));
  assert.equal(pg.$('.consentimento-opcoes').hidden, false);
  const [anuncios, estatisticas] = pg.$$('.consentimento input');
  assert.equal(pg.document.activeElement, anuncios);
  estatisticas.checked = true;
  pg.clicar(pg.botao('Salvar escolhas'));
  assert.deepEqual(pg.scriptsExternos(), ['https://www.googletagmanager.com/gtag/js?id=G-ABCDE12345']);
  const { em, ...guardado } = pg.guardado('cdz:consentimento');
  assert.deepEqual(guardado, { v: 1, anuncios: false, estatisticas: true });
  assert.ok(Date.parse(em));
});

test('voltar atrás: apaga os cookies de estatística, recarrega a página e não reativa nada', async () => {
  const pg = await abrir(GUIAS, {
    guardado: escolha(true, true),
    url: 'https://rcjrpaulo.github.io/codigo-do-zero/guias/',
  });
  pg.document.cookie = 'cdz_ga=1; path=/codigo-do-zero';
  pg.document.cookie = 'cdz_ga_ABC=1; path=/';
  pg.document.cookie = 'outro=1; path=/';
  pg.clicar('[data-abrir-consentimento]');
  pg.clicar('[data-abrir-consentimento]');
  assert.equal(pg.$$('.consentimento').length, 1, 'não abre dois painéis');
  pg.clicar(pg.botao('Recusar tudo'));
  assert.equal(pg.document.cookie, 'outro=1');
  assert.equal(pg.recargas, 1);
  assert.equal(pg.guardado('cdz:consentimento').anuncios, false);
});

test('retirar só os anúncios recarrega, mas mantém os cookies de estatística aceitos', async () => {
  const pg = await abrir(GUIAS, { guardado: escolha(true, true) });
  pg.document.cookie = 'cdz_ga=1; path=/';
  pg.clicar('[data-abrir-consentimento]');
  pg.clicar(pg.botao('Escolher'));
  pg.$$('.consentimento input')[0].checked = false;
  pg.clicar(pg.botao('Salvar escolhas'));
  assert.equal(pg.recargas, 1);
  assert.equal(pg.document.cookie, 'cdz_ga=1');
});

test('site só com estatísticas ou só com anúncios pergunta apenas o que usa', async () => {
  const soGa = await abrir('<html data-ga="G-ABCDE12345"><body></body></html>');
  assert.match(soGa.$('.consentimento').textContent, /Google para saber quais páginas/);
  soGa.clicar(soGa.botao('Escolher'));
  assert.equal(soGa.document.activeElement, soGa.$('input'));
  soGa.$('input').checked = true;
  soGa.clicar(soGa.botao('Salvar escolhas'));
  assert.equal(soGa.scriptsExternos().length, 1);
  assert.equal([...soGa.window.dataLayer].find(x => x[0] === 'config')[2].cookie_path, '/');

  const soAds = await abrir(
    '<html data-ads="ca-pub-1234567890123456"><body><div class="ad-slot" data-ad-slot="123456" hidden></div><div class="ad-slot" data-ad-slot="1&quot;><script>" hidden></div></body></html>'
  );
  assert.match(soAds.$('.consentimento').textContent, /Google AdSense\./);
  soAds.clicar(soAds.botao('Escolher'));
  soAds.$('input').checked = true;
  soAds.clicar(soAds.botao('Salvar escolhas'));
  assert.equal(soAds.consentido().ad_personalization, 'granted');
  assert.equal(soAds.window.adsbygoogle.requestNonPersonalizedAds, undefined);
  assert.equal(soAds.$$('ins').length, 1, 'código de anúncio fora do formato é ignorado');
  const denovo = await abrir(
    '<html data-ads="ca-pub-1234567890123456"><body><button data-abrir-consentimento>p</button></body></html>',
    { guardado: escolha(true, false) }
  );
  denovo.document.cookie = 'cdz_ga=1; path=/';
  denovo.clicar('[data-abrir-consentimento]');
  denovo.clicar(denovo.botao('Recusar tudo'));
  assert.equal(denovo.document.cookie, '');
});

test('identificadores fora do formato desligam tudo; sem armazenamento a pergunta volta e nada carrega', async () => {
  const ruim = await abrir('<html data-ads="ca-pub-1&quot;><script>" data-ga="UA-1"><body></body></html>');
  assert.equal(ruim.$('.consentimento'), null);
  assert.deepEqual(ruim.scriptsExternos(), []);
  const privado = await abrir(GUIAS, { semArmazenamento: true });
  assert.ok(privado.$('.consentimento'));
  privado.clicar(privado.botao('Aceitar tudo'));
  assert.deepEqual(privado.scriptsExternos(), [], 'sem conseguir registrar o aceite, nada de terceiros é carregado');
  assert.deepEqual(privado.consentido(), NEGADO);
});
