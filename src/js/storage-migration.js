// Moves what the first version of the site saved under Portuguese keys to the current keys, so that nobody loses
// progress, drafts, name or privacy choice. Runs when storage.js loads, before anything is read.
//
//   cdz:progresso      -> cdz:progress       cdz:nome          -> cdz:name
//   cdz:consentimento  -> cdz:consent        cdz:rascunho:<id> -> cdz:draft:<id>
//
// The old key is only removed after the new one has been written. What is not understood stays where it is
// (the erase button removes every key with the "cdz:" prefix, old ones included). Running it again does no harm.
import { draftIdFromV1, mergeProgress, progressFromV1, validateProgress } from './core/progress.js';

const OLD_DRAFT_PREFIX = 'cdz:rascunho:';

function parse(text) {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

/** A tab opened before the update may still write the old key: the two progresses are merged. */
function newProgress(oldText, currentText) {
  const old = validateProgress(progressFromV1(parse(oldText)));
  if (!old.ok) return null;
  const current = validateProgress(parse(currentText));
  return JSON.stringify(current.ok ? mergeProgress(current.progress, old.progress) : old.progress);
}

/** The most recent choice wins: someone may have withdrawn consent in a tab opened before the update. */
function newConsent(oldText, currentText) {
  const old = parse(oldText);
  if (old?.v !== 1 || typeof old.anuncios !== 'boolean' || typeof old.estatisticas !== 'boolean') return null;
  const at = typeof old.em === 'string' ? old.em : '';
  if (String(parse(currentText)?.at || '') > at) return currentText;
  return JSON.stringify({ v: 2, ads: old.anuncios, analytics: old.estatisticas, at });
}

const keepCurrent = (oldText, currentText) => currentText ?? oldText;

function move(storage, oldKey, newKey, convert) {
  try {
    const oldText = storage.getItem(oldKey);
    if (oldText === null) return;
    const text = convert(oldText, storage.getItem(newKey));
    if (text === null) return;
    storage.setItem(newKey, text);
    storage.removeItem(oldKey);
  } catch {
    /* storage is full or blocked: the old key stays for the next visit */
  }
}

/** @param {Storage} storage */
export function migrateStorage(storage) {
  move(storage, 'cdz:progresso', 'cdz:progress', newProgress);
  move(storage, 'cdz:consentimento', 'cdz:consent', newConsent);
  move(storage, 'cdz:nome', 'cdz:name', keepCurrent);
  const keys = Array.from({ length: storage.length }, (_, i) => storage.key(i));
  for (const key of keys.filter(k => k?.startsWith(OLD_DRAFT_PREFIX)))
    move(storage, key, `cdz:draft:${draftIdFromV1(key.slice(OLD_DRAFT_PREFIX.length))}`, keepCurrent);
}
