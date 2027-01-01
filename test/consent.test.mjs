// LGPD (Brazilian data protection law): nothing from third parties before consent, refusing is as easy as accepting and it can be undone.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { openPage } from './support/browser.mjs';
import { buildSite, ENABLED } from './support/mini-site.mjs';

const site = buildSite('consent', { config: ENABLED });
assert.equal(site.code, 0, site.text);
const GUIDES = site.page('guias');
const choice = (ads, analytics) => ({
  'cdz:consent': JSON.stringify({ v: 2, ads, analytics, at: '' }),
});

async function open(html = GUIDES, opts) {
  const pg = openPage(html, opts);
  (await pg.importModule('consent.js')).init();
  pg.button = name => pg.$$('.consent button').find(b => b.textContent === name);
  pg.consented = () => [...pg.window.dataLayer].filter(x => x[0] === 'consent').at(-1)[2];
  return pg;
}
const DENIED = {
  ad_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied',
  analytics_storage: 'denied',
};

test('first visit: asks, loads nothing from third parties and leaves no box pre-checked', async () => {
  const pg = await open();
  assert.deepEqual(pg.externalScripts(), []);
  assert.deepEqual(pg.consented(), DENIED);
  const panel = pg.$('.consent');
  assert.equal(panel.getAttribute('role'), 'dialog');
  assert.match(
    panel.textContent,
    /mostrar anúncios \(que mantêm o site gratuito\) e saber quais páginas são mais usadas/
  );
  assert.equal(panel.querySelector('a').getAttribute('href'), '/codigo-do-zero/privacidade/');
  assert.deepEqual(
    pg.$$('.consent input').map(i => i.checked),
    [false, false]
  );
  assert.equal(
    pg.button('Recusar tudo').className,
    pg.button('Aceitar tudo').className,
    'refusing has the same prominence as accepting'
  );
});

test('refuse: nothing loads and the choice is saved for the next visit', async () => {
  const pg = await open();
  pg.click(pg.button('Recusar tudo'));
  assert.equal(pg.$('.consent'), null);
  assert.deepEqual(pg.externalScripts(), []);
  assert.deepEqual(pg.consented(), DENIED);
  const back = await open(GUIDES, { saved: choice(false, false) });
  assert.equal(back.$('.consent'), null, 'does not ask again');
  assert.deepEqual(back.externalScripts(), []);
  assert.equal(back.$('.ad-slot').hidden, true);
});

test('accept all: loads the two services only once, with non-personalized ads', async () => {
  const pg = await open();
  pg.click(pg.button('Aceitar tudo'));
  assert.deepEqual(pg.externalScripts(), [
    'https://www.googletagmanager.com/gtag/js?id=G-ABCDE12345',
    'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1234567890123456',
  ]);
  assert.deepEqual(pg.consented(), {
    ad_storage: 'granted',
    ad_user_data: 'granted',
    ad_personalization: 'denied',
    analytics_storage: 'granted',
  });
  assert.equal(pg.window.adsbygoogle.requestNonPersonalizedAds, 1);
  const ad = pg.$('.ad-slot ins.adsbygoogle');
  assert.deepEqual([ad.dataset.adClient, ad.dataset.adSlot], ['ca-pub-1234567890123456', '1234567890']);
  assert.equal(pg.$('.ad-slot').hidden, false);
  pg.click('[data-open-consent]');
  assert.deepEqual(
    pg.$$('.consent input').map(i => i.checked),
    [true, true],
    'reopening shows the choice that was made'
  );
  pg.click(pg.button('Aceitar tudo'));
  assert.equal(pg.externalScripts().length, 2);
  assert.equal(pg.reloads, 0);
});

test('choose: it is possible to accept only analytics', async () => {
  const pg = await open();
  pg.click(pg.button('Escolher'));
  assert.equal(pg.$('.consent-options').hidden, false);
  const [ads, analytics] = pg.$$('.consent input');
  assert.equal(pg.document.activeElement, ads);
  analytics.checked = true;
  pg.click(pg.button('Salvar escolhas'));
  assert.deepEqual(pg.externalScripts(), ['https://www.googletagmanager.com/gtag/js?id=G-ABCDE12345']);
  const { at, ...saved } = pg.saved('cdz:consent');
  assert.deepEqual(saved, { v: 2, ads: false, analytics: true });
  assert.ok(Date.parse(at));
});

test('change of mind: erases the analytics cookies, reloads the page and does not turn anything back on', async () => {
  const pg = await open(GUIDES, {
    saved: choice(true, true),
    url: 'https://rcjrpaulo.github.io/codigo-do-zero/guias/',
  });
  pg.document.cookie = 'cdz_ga=1; path=/codigo-do-zero';
  pg.document.cookie = 'cdz_ga_ABC=1; path=/';
  pg.document.cookie = 'other=1; path=/';
  pg.click('[data-open-consent]');
  pg.click('[data-open-consent]');
  assert.equal(pg.$$('.consent').length, 1, 'does not open two panels');
  pg.click(pg.button('Recusar tudo'));
  assert.equal(pg.document.cookie, 'other=1');
  assert.equal(pg.reloads, 1);
  assert.equal(pg.saved('cdz:consent').ads, false);
});

test('withdrawing only ads reloads, but keeps the accepted analytics cookies', async () => {
  const pg = await open(GUIDES, { saved: choice(true, true) });
  pg.document.cookie = 'cdz_ga=1; path=/';
  pg.click('[data-open-consent]');
  pg.click(pg.button('Escolher'));
  pg.$$('.consent input')[0].checked = false;
  pg.click(pg.button('Salvar escolhas'));
  assert.equal(pg.reloads, 1);
  assert.equal(pg.document.cookie, 'cdz_ga=1');
});

test('a site with only analytics or only ads asks just about what it uses', async () => {
  const gaOnly = await open('<html data-ga="G-ABCDE12345"><body></body></html>');
  assert.match(gaOnly.$('.consent').textContent, /Google para saber quais páginas/);
  gaOnly.click(gaOnly.button('Escolher'));
  assert.equal(gaOnly.document.activeElement, gaOnly.$('input'));
  gaOnly.$('input').checked = true;
  gaOnly.click(gaOnly.button('Salvar escolhas'));
  assert.equal(gaOnly.externalScripts().length, 1);
  assert.equal([...gaOnly.window.dataLayer].find(x => x[0] === 'config')[2].cookie_path, '/');

  const adsOnly = await open(
    '<html data-ads="ca-pub-1234567890123456"><body><div class="ad-slot" data-ad-slot="123456" hidden></div><div class="ad-slot" data-ad-slot="1&quot;><script>" hidden></div></body></html>'
  );
  assert.match(adsOnly.$('.consent').textContent, /Google AdSense\./);
  adsOnly.click(adsOnly.button('Escolher'));
  adsOnly.$('input').checked = true;
  adsOnly.click(adsOnly.button('Salvar escolhas'));
  assert.equal(adsOnly.consented().ad_personalization, 'granted');
  assert.equal(adsOnly.window.adsbygoogle.requestNonPersonalizedAds, undefined);
  assert.equal(adsOnly.$$('ins').length, 1, 'an ad code outside the format is ignored');
  const again = await open(
    '<html data-ads="ca-pub-1234567890123456"><body><button data-open-consent>p</button></body></html>',
    { saved: choice(true, false) }
  );
  again.document.cookie = 'cdz_ga=1; path=/';
  again.click('[data-open-consent]');
  again.click(again.button('Recusar tudo'));
  assert.equal(again.document.cookie, '');
});

test('identifiers outside the format turn everything off; without storage the question comes back and nothing loads', async () => {
  const bad = await open('<html data-ads="ca-pub-1&quot;><script>" data-ga="UA-1"><body></body></html>');
  assert.equal(bad.$('.consent'), null);
  assert.deepEqual(bad.externalScripts(), []);
  const privateMode = await open(GUIDES, { withoutStorage: true });
  assert.ok(privateMode.$('.consent'));
  privateMode.click(privateMode.button('Aceitar tudo'));
  assert.deepEqual(
    privateMode.externalScripts(),
    [],
    'when consent cannot be recorded, nothing from third parties is loaded'
  );
  assert.deepEqual(privateMode.consented(), DENIED);
});
