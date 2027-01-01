// Access to localStorage. Rules of this file:
//  - every key of the site starts with "cdz:" (on rcjrpaulo.github.io other sites share the same origin);
//  - nothing read from here is trusted: everything is validated before use;
//  - erasing removes ONLY the keys with the prefix; the global storage clear is never used.
import { validateProgress, emptyProgress, validateDrafts, cleanName, isExerciseId, LIMITS } from './core/progress.js';
import { migrateStorage } from './storage-migration.js';

export const PREFIX = 'cdz:';
const PROGRESS_KEY = `${PREFIX}progress`;
const NAME_KEY = `${PREFIX}name`;
const CONSENT_KEY = `${PREFIX}consent`;
const DRAFT_PREFIX = `${PREFIX}draft:`;

try {
  migrateStorage(window.localStorage);
} catch {
  /* storage unavailable */
}

function read(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}
function write(key, value) {
  try {
    window.localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}
function remove(key) {
  try {
    window.localStorage.removeItem(key);
  } catch {
    /* storage unavailable */
  }
}
function readJson(key, limit = 400000) {
  const text = read(key);
  if (typeof text !== 'string' || text.length > limit) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

export function readProgress() {
  const r = validateProgress(readJson(PROGRESS_KEY));
  return r.ok ? r.progress : emptyProgress();
}
export function saveProgress(progress) {
  const ok = write(PROGRESS_KEY, JSON.stringify(validateProgress(progress).progress));
  document.dispatchEvent(new CustomEvent('cdz:progress'));
  return ok;
}

export function readDraft(id) {
  if (!isExerciseId(id)) return null;
  const text = read(DRAFT_PREFIX + id);
  return typeof text === 'string' && text.length <= LIMITS.draftSize ? text : null;
}
export function saveDraft(id, code) {
  if (!isExerciseId(id) || typeof code !== 'string' || code.length > LIMITS.draftSize) return false;
  return write(DRAFT_PREFIX + id, code);
}
export function removeDraft(id) {
  if (isExerciseId(id)) remove(DRAFT_PREFIX + id);
}
function siteKeys() {
  const keys = [];
  try {
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const c = window.localStorage.key(i);
      if (typeof c === 'string' && c.startsWith(PREFIX)) keys.push(c);
    }
  } catch {
    /* storage unavailable */
  }
  return keys;
}
export function allDrafts() {
  const raw = {};
  for (const key of siteKeys()) {
    if (key.startsWith(DRAFT_PREFIX)) raw[key.slice(DRAFT_PREFIX.length)] = read(key);
  }
  return validateDrafts(raw);
}

export function readName() {
  return cleanName(read(NAME_KEY) || '');
}
export function saveName(name) {
  return write(NAME_KEY, cleanName(name));
}

/** @returns {{ads:boolean, analytics:boolean, at:string} | null} */
export function readConsent() {
  const c = readJson(CONSENT_KEY, 500);
  if (!c || typeof c !== 'object' || Array.isArray(c) || c.v !== 2) return null;
  if (typeof c.ads !== 'boolean' || typeof c.analytics !== 'boolean') return null;
  return { ads: c.ads, analytics: c.analytics, at: typeof c.at === 'string' ? c.at.slice(0, 30) : '' };
}
export function saveConsent(ads, analytics) {
  return write(CONSENT_KEY, JSON.stringify({ v: 2, ads: !!ads, analytics: !!analytics, at: new Date().toISOString() }));
}

/** Erases everything THIS site has saved (only keys with the prefix). Returns how many keys it removed. */
export function eraseAll() {
  const keys = siteKeys();
  for (const c of keys) remove(c);
  document.dispatchEvent(new CustomEvent('cdz:progress'));
  return keys.length;
}
