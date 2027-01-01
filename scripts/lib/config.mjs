// Reads and validates site.config.json. Everything that goes into HTML, CSP or a URL is validated here.
import { readFileSync } from 'node:fs';
import { safeUrl } from '../../src/js/core/escape.js';

const text = v => (typeof v === 'string' ? v.trim() : '');
const object = v => (v && typeof v === 'object' ? v : {});

const RE_BASE_URL = /^https:\/\/[a-z0-9.-]+(\/[a-z0-9._~-]+)*$/i;
const RE_BASE_URL_LOCAL = /^http:\/\/localhost(:\d+)?(\/[a-z0-9._~-]+)*$/i;
const AD_POSITIONS = ['content'];

/** Rules of the simple fields: [what is wrong, message]. An empty optional field is accepted. */
const RULES = [
  [c => c.name.length > 40 || /[<>]/.test(c.name), 'name: up to 40 characters, without < or >'],
  [
    c => !RE_BASE_URL.test(c.baseUrl) && !RE_BASE_URL_LOCAL.test(c.baseUrl),
    'baseUrl: must be an https:// address without a trailing slash',
  ],
  [c => !/^(\/[a-z0-9][a-z0-9._-]*)*$/i.test(c.basePath), 'basePath: empty or in the format /folder'],
  [c => c.baseUrl && !c.baseUrl.endsWith(c.basePath), 'baseUrl must end with the basePath'],
  [
    c => c.contactEmail && !/^[^\s@<>"']+@[^\s@<>"']+\.[a-z]{2,}$/i.test(c.contactEmail),
    'contactEmail: invalid e-mail',
  ],
  [
    c => c.adsenseClient && !/^ca-pub-\d{10,20}$/.test(c.adsenseClient),
    'adsenseClient: expected format ca-pub-0000000000000000',
  ],
  [c => c.ga4Id && !/^G-[A-Z0-9]{4,20}$/.test(c.ga4Id), 'ga4Id: expected format G-XXXXXXXXXX'],
  [
    c => c.pixKey.length > 140 || /[<>"'`\s]/.test(c.pixKey),
    'pixKey: up to 140 characters, without spaces, quotes or < >',
  ],
];

function readSlots(raw, errors) {
  const slots = {};
  for (const [name, id] of Object.entries(object(raw))) {
    if (!AD_POSITIONS.includes(name))
      errors.push(`adsenseSlots: unknown position "${name}" (accepted: ${AD_POSITIONS.join(', ')})`);
    else if (!/^\d{6,20}$/.test(String(id))) errors.push(`adsenseSlots.${name}: must be the number of the ad unit`);
    else slots[name] = String(id);
  }
  return slots;
}

function readAffiliates(raw, errors) {
  const list = [];
  for (const [key, item] of Object.entries(object(raw))) {
    const url = safeUrl(item?.url);
    if (!/^[a-z0-9-]{1,40}$/.test(key) || !/^https:\/\//i.test(url || '') || !text(item?.label)) {
      errors.push(`affiliates.${key}: needs a "label" and a "url" starting with https://`);
      continue;
    }
    const [label, description] = [text(item.label).slice(0, 80), text(item.description).slice(0, 200)];
    list.push({ key, url, label, description });
  }
  return list;
}

export function validateConfig(raw) {
  const c = {
    name: text(raw.name) || 'Código do Zero',
    baseUrl: text(raw.baseUrl).replace(/\/+$/, ''),
    basePath: text(raw.basePath).replace(/\/+$/, ''),
    contactEmail: text(raw.contactEmail),
    adsenseClient: text(raw.adsenseClient),
    adsenseSlots: {},
    nonPersonalizedAds: raw.nonPersonalizedAds !== false,
    ga4Id: text(raw.ga4Id),
    affiliates: [],
    pixKey: text(raw.pixKey),
  };
  const errors = RULES.filter(([wrong]) => wrong(c)).map(([, message]) => message);
  c.adsenseSlots = readSlots(raw.adsenseSlots, errors);
  c.affiliates = readAffiliates(raw.affiliates, errors);
  if (errors.length) throw new Error(`invalid site.config.json:\n  - ${errors.join('\n  - ')}`);
  c.hasAds = !!c.adsenseClient;
  c.hasAnalytics = !!c.ga4Id;
  c.hasConsent = c.hasAds || c.hasAnalytics;
  return c;
}

export function readConfig(path) {
  return validateConfig(JSON.parse(readFileSync(path, 'utf8')));
}
