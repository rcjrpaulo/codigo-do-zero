// Consent (LGPD, the Brazilian data protection law) for ads and analytics. Only loaded when the site has AdSense or GA4 configured.
// Rules: nothing from third parties before consent; separate options; refusing is as easy as accepting;
// no pre-checked boxes; the choice can be changed later through the privacy preferences link in the footer.
import { readConsent, saveConsent } from './storage.js';
import { button, el } from './dom.js';

const data = document.documentElement.dataset;
const BASE = data.base || '';
const ADS = /^ca-pub-\d{10,20}$/.test(data.ads || '') ? data.ads : '';
const GA = /^G-[A-Z0-9]{4,20}$/.test(data.ga || '') ? data.ga : '';
const NPA = 'adsNpa' in data;
let adsLoaded = false;
let gaLoaded = false;

window.dataLayer = window.dataLayer || [];
/** gtag.js only understands the `arguments` object, not an array: that is why we do not use (...args). */
function gtag() {
  window.dataLayer.push(arguments);
}
// Consent Mode v2: everything denied by default. This only writes to a local list; no request leaves from here.
gtag('consent', 'default', {
  ad_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied',
  analytics_storage: 'denied',
});

function script(src) {
  const s = document.createElement('script');
  s.async = true;
  s.src = src;
  document.head.append(s);
  return s;
}

function loadAnalytics() {
  if (gaLoaded) return;
  gaLoaded = true;
  gtag('js', new Date());
  gtag('config', GA, {
    anonymize_ip: true,
    cookie_prefix: 'cdz',
    cookie_path: BASE || '/',
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  });
  script(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA)}`);
}

function fillSlot(space) {
  space.hidden = false;
  const ins = document.createElement('ins');
  ins.className = 'adsbygoogle';
  ins.dataset.adClient = ADS;
  ins.dataset.adSlot = space.dataset.adSlot;
  ins.dataset.adFormat = 'auto';
  ins.dataset.fullWidthResponsive = 'true';
  space.append(ins);
  window.adsbygoogle.push({});
}

function loadAds() {
  if (adsLoaded) return;
  adsLoaded = true;
  window.adsbygoogle = window.adsbygoogle || [];
  if (NPA) window.adsbygoogle.requestNonPersonalizedAds = 1;
  const s = script(`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(ADS)}`);
  s.crossOrigin = 'anonymous';
  for (const space of document.querySelectorAll('.ad-slot[data-ad-slot]'))
    if (/^\d{6,20}$/.test(space.dataset.adSlot)) fillSlot(space);
}

function apply(c) {
  const ads = !!(ADS && c?.ads);
  const analytics = !!(GA && c?.analytics);
  const permission = yes => (yes ? 'granted' : 'denied');
  gtag('consent', 'update', {
    ad_storage: permission(ads),
    ad_user_data: permission(ads),
    ad_personalization: permission(ads && !NPA),
    analytics_storage: permission(analytics),
  });
  if (analytics) loadAnalytics();
  if (ads) loadAds();
}

function deleteAnalyticsCookies() {
  for (const par of document.cookie.split(';')) {
    const name = par.split('=')[0].trim();
    if (!name.startsWith('cdz_ga')) continue;
    for (const path of new Set([BASE || '/', '/']))
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=${path}`;
  }
}

function buildText() {
  const uses = [
    ADS ? 'mostrar anúncios (que mantêm o site gratuito)' : '',
    GA ? 'saber quais páginas são mais usadas' : '',
  ]
    .filter(Boolean)
    .join(' e ');
  const text = el(
    'p',
    '',
    `O site funciona sem cadastro e o seu código não sai do aparelho. Com a sua permissão, usamos serviços do Google para ${uses}. Nada disso é carregado antes de você escolher, e recusar não tira nenhum recurso. `
  );
  const link = el('a', '', 'Política de Privacidade');
  link.href = `${BASE}/privacidade/`;
  text.append(link, '.');
  return text;
}

/** One box per purpose in use. Never pre-checked: it only reflects a choice you have already made. */
function buildOptions(current) {
  const list = el('div', 'consent-options');
  list.hidden = true;
  const boxes = {};
  const option = (key, heading, description) => {
    const box = el('input');
    box.type = 'checkbox';
    box.checked = !!current?.[key];
    boxes[key] = box;
    const span = el('span');
    span.append(el('strong', '', heading), ' ', el('span', 'note', description));
    const label = el('label', 'consent-option');
    label.append(box, span);
    list.append(label);
  };
  if (ADS) option('ads', 'Anúncios', NPA ? 'Google AdSense, sempre não personalizados.' : 'Google AdSense.');
  if (GA) option('analytics', 'Estatísticas', 'Google Analytics, para medir visitas.');
  return { list, boxes };
}

let panel = null;

function decide(ads, analytics) {
  const before = readConsent();
  saveConsent(ads, analytics);
  panel.remove();
  panel = null;
  const withdrew = before && ((before.ads && !ads) || (before.analytics && !analytics));
  if (withdrew) {
    if (!analytics) deleteAnalyticsCookies();
    window.location.reload(); // reloads so that the scripts already loaded stop running
    return;
  }
  apply(readConsent());
}

function buildButtons({ list, boxes }) {
  const bar = el('div', 'consent-buttons');
  const refuse = button('Recusar tudo');
  const accept = button('Aceitar tudo');
  const choose = button('Escolher', 'button-light');
  bar.append(refuse, accept, choose);
  refuse.addEventListener('click', () => decide(false, false));
  accept.addEventListener('click', () => decide(!!ADS, !!GA));
  choose.addEventListener('click', () => {
    if (!list.hidden) {
      decide(!!boxes.ads?.checked, !!boxes.analytics?.checked);
      return;
    }
    list.hidden = false;
    choose.textContent = 'Salvar escolhas';
    (boxes.ads || boxes.analytics).focus();
  });
  return bar;
}

function open() {
  if (panel) {
    panel.querySelector('button').focus();
    return;
  }
  panel = el('section', 'consent');
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-modal', 'false');
  panel.setAttribute('aria-labelledby', 'consent-title');
  const title = el('h2', '', 'Sua privacidade');
  title.id = 'consent-title';
  const options = buildOptions(readConsent());
  panel.append(title, buildText(), options.list, buildButtons(options));
  document.body.append(panel);
}

export function init() {
  if (!ADS && !GA) return;
  for (const b of document.querySelectorAll('[data-open-consent]')) b.addEventListener('click', open);
  const c = readConsent();
  if (c) apply(c);
  else open();
}
