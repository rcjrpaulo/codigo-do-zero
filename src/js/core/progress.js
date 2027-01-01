// Student progress: format, validation, day streak, export and import.
// Pure logic (no DOM and no localStorage) so that it can be tested in Node.
//
// Saved format (version 2; version 1 had Portuguese field names, see storage-migration.js):
// {
//   v: 2,
//   exercises: { "<id>": { ok: boolean, tries: number of attempts, date: "YYYY-MM-DD" | null } },
//   quizzes:   { "<lesson slug>": "YYYY-MM-DD" },
//   days:      ["YYYY-MM-DD", ...]   // days on which the student completed something
//   last:      "<lesson slug>" | null
// }

export const VERSION = 2;
export const APP = 'codigo-do-zero';
export const LIMITS = {
  fileSize: 300000, // characters of the imported file
  exercises: 2000,
  quizzes: 500,
  days: 3700,
  attempts: 9999,
  drafts: 400,
  draftSize: 20000,
};

const RE_EXERCISE_ID = /^[a-z0-9]+(?:-[a-z0-9]+)*\.[a-z0-9]+(?:-[a-z0-9]+)*$/;
const RE_SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const RE_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;
const FORBIDDEN = new Set(['__proto__', 'constructor', 'prototype']);

export function emptyProgress() {
  return { v: VERSION, exercises: {}, quizzes: {}, days: [], last: null };
}

export function isValidDate(text) {
  if (typeof text !== 'string') return false;
  const m = RE_DATE.exec(text);
  if (!m) return false;
  const [year, month, day] = [Number(m[1]), Number(m[2]), Number(m[3])];
  if (year < 2020 || year > 2100) return false;
  const d = new Date(Date.UTC(year, month - 1, day));
  return d.getUTCFullYear() === year && d.getUTCMonth() === month - 1 && d.getUTCDate() === day;
}

/** Local date of the device as YYYY-MM-DD. */
export function localDate(now = new Date()) {
  const p = n => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}`;
}

const isPlainObject = o => o !== null && typeof o === 'object' && !Array.isArray(o);
const isValidExerciseId = id =>
  typeof id === 'string' &&
  id.length <= 120 &&
  RE_EXERCISE_ID.test(id) &&
  !id.split('.').some(part => FORBIDDEN.has(part));
const isValidSlug = s => typeof s === 'string' && s.length <= 80 && RE_SLUG.test(s) && !FORBIDDEN.has(s);

// Each cleaner receives a piece of the saved progress and returns only what is valid, counting what it threw away.
function cleanExercises(raw) {
  const value = {};
  let n = 0;
  let discarded = 0;
  for (const [id, item] of Object.entries(raw)) {
    if (n >= LIMITS.exercises || !isValidExerciseId(id) || !isPlainObject(item) || typeof item.ok !== 'boolean') {
      discarded += 1;
      continue;
    }
    const tries = Number.isInteger(item.tries) && item.tries >= 0 ? Math.min(item.tries, LIMITS.attempts) : 0;
    value[id] = { ok: item.ok, tries, date: isValidDate(item.date) ? item.date : null };
    n += 1;
  }
  return { value, discarded };
}

function cleanQuizzes(raw) {
  const value = {};
  let n = 0;
  let discarded = 0;
  for (const [slug, date] of Object.entries(raw)) {
    if (n >= LIMITS.quizzes || !isValidSlug(slug) || !isValidDate(date)) {
      discarded += 1;
      continue;
    }
    value[slug] = date;
    n += 1;
  }
  return { value, discarded };
}

function cleanDays(raw) {
  const received = raw.slice(0, LIMITS.days * 2);
  const valid = received.filter(isValidDate);
  return {
    value: [...new Set(valid)].sort().slice(-LIMITS.days),
    discarded: received.length - valid.length,
  };
}

/**
 * Receives anything (from localStorage or from an imported file) and returns a NEW, clean progress
 * with only what is valid. Never reuses the received object.
 * @returns {{ok:boolean, progress:object, discarded:number, reason?:string}}
 */
export function validateProgress(raw) {
  const refuse = reason => ({ ok: false, progress: emptyProgress(), discarded: 0, reason });
  if (!isPlainObject(raw)) return refuse('O conteúdo não é um progresso do Código do Zero.');
  if (raw.v !== VERSION) return refuse('Versão de progresso desconhecida.');

  const exercises = cleanExercises(isPlainObject(raw.exercises) ? raw.exercises : {});
  const quizzes = cleanQuizzes(isPlainObject(raw.quizzes) ? raw.quizzes : {});
  const days = cleanDays(Array.isArray(raw.days) ? raw.days : []);
  return {
    ok: true,
    progress: {
      v: VERSION,
      exercises: exercises.value,
      quizzes: quizzes.value,
      days: days.value,
      last: isValidSlug(raw.last) ? raw.last : null,
    },
    discarded: exercises.discarded + quizzes.discarded + days.discarded,
  };
}

function markDay(p, today) {
  if (isValidDate(today) && !p.days.includes(today)) {
    p.days = [...p.days, today].sort().slice(-LIMITS.days);
  }
}

/** Records an attempt at an exercise. Returns a new progress. */
export function recordExercise(progress, id, passed, today = localDate()) {
  const p = validateProgress(progress).progress;
  if (!isValidExerciseId(id)) return p;
  const current = p.exercises[id] || { ok: false, tries: 0, date: null };
  const updated = {
    ok: current.ok || !!passed,
    tries: Math.min(current.tries + 1, LIMITS.attempts),
    date: current.date,
  };
  if (passed && !current.ok) {
    updated.date = isValidDate(today) ? today : null;
    markDay(p, today);
  }
  p.exercises = { ...p.exercises, [id]: updated };
  return p;
}

export function recordQuiz(progress, lessonSlug, today = localDate()) {
  const p = validateProgress(progress).progress;
  if (!isValidSlug(lessonSlug) || !isValidDate(today)) return p;
  if (!p.quizzes[lessonSlug]) {
    p.quizzes = { ...p.quizzes, [lessonSlug]: today };
    markDay(p, today);
  }
  return p;
}

export function recordVisit(progress, lessonSlug) {
  const p = validateProgress(progress).progress;
  if (isValidSlug(lessonSlug)) p.last = lessonSlug;
  return p;
}

function previousDay(date) {
  const [a, m, d] = date.split('-').map(Number);
  const dt = new Date(Date.UTC(a, m - 1, d - 1));
  return dt.toISOString().slice(0, 10);
}

/**
 * Streak of consecutive study days.
 * `current` holds while the student studied today or yesterday (yesterday still leaves time to keep it).
 */
export function calculateStreak(days, today = localDate()) {
  const set = new Set((days || []).filter(isValidDate));
  let best = 0;
  for (const d of set) {
    if (set.has(previousDay(d))) continue; // only starts counting on the first day of each streak
    let n = 1;
    let nextDay = d;
    for (;;) {
      const [a, m, dd] = nextDay.split('-').map(Number);
      nextDay = new Date(Date.UTC(a, m - 1, dd + 1)).toISOString().slice(0, 10);
      if (!set.has(nextDay)) break;
      n += 1;
    }
    if (n > best) best = n;
  }
  let current = 0;
  if (isValidDate(today)) {
    let cursor = set.has(today) ? today : previousDay(today);
    while (set.has(cursor)) {
      current += 1;
      cursor = previousDay(cursor);
    }
  }
  return { current, best, studiedToday: set.has(today), total: set.size };
}

function lessonStatus(lesson, p) {
  const ids = lesson.exercises || [];
  const solved = ids.filter(id => p.exercises[id]?.ok).length;
  const published = lesson.published !== false;
  return {
    slug: lesson.slug,
    title: lesson.title,
    published,
    completed: published && ids.length > 0 && solved === ids.length,
    solved,
    total: ids.length,
    quiz: !!p.quizzes[lesson.slug],
  };
}

/**
 * Crosses the progress with the course map (assets/v-<version>/data/course.json).
 * A lesson is completed when all of its exercises have been solved.
 */
export function courseSummary(progress, courseMap) {
  const p = validateProgress(progress).progress;
  const minutes = new Map();
  const modules = (courseMap?.modules || []).map(mod => ({
    id: mod.id,
    title: mod.title,
    lessons: (mod.lessons || []).map(lesson => {
      const status = lessonStatus(lesson, p);
      minutes.set(status, lesson.minutes || 0);
      return status;
    }),
  }));
  const publishedLessons = modules.flatMap(m => m.lessons).filter(a => a.published);
  const completedLessons = publishedLessons.filter(a => a.completed);
  const pending = publishedLessons.filter(a => !a.completed);
  const sum = (lessons, value) => lessons.reduce((n, a) => n + value(a), 0);
  const totalExercises = sum(publishedLessons, a => a.total);
  const solvedExercises = sum(publishedLessons, a => a.solved);
  const next = pending[0]?.slug ?? null;
  return {
    modules,
    publishedLessons: publishedLessons.length,
    completedLessons: completedLessons.length,
    totalExercises,
    solvedExercises,
    completedMinutes: sum(completedLessons, a => minutes.get(a)),
    totalMinutes: sum(publishedLessons, a => minutes.get(a)),
    percent: totalExercises ? Math.floor((solvedExercises / totalExercises) * 100) : 0,
    complete: publishedLessons.length > 0 && pending.length === 0,
    next,
    resume: pending.some(a => a.slug === p.last) ? p.last : next,
  };
}

/**
 * Code drafts: { "<exercise id>": "code" }. Returns a new object with only what is valid.
 * The content is always treated as plain text (it goes into a <textarea>), never as HTML.
 */
export function validateDrafts(raw) {
  const clean = {};
  if (!isPlainObject(raw)) return clean;
  let n = 0;
  for (const id of Object.keys(raw)) {
    const code = raw[id];
    if (n >= LIMITS.drafts) break;
    if (!isValidExerciseId(id) || typeof code !== 'string' || code.length > LIMITS.draftSize) continue;
    Object.defineProperty(clean, id, { value: code, enumerable: true, writable: true, configurable: true });
    n += 1;
  }
  return clean;
}

/** Text of the export file. */
export function exportProgress(progress, now = new Date(), drafts = {}) {
  const p = validateProgress(progress).progress;
  return JSON.stringify(
    { app: APP, exportedAt: now.toISOString(), progress: p, drafts: validateDrafts(drafts) },
    null,
    2
  );
}

// ── Format of the first version of the site (Portuguese field names) ──
// These functions translate it into the current one and do not validate anything. Never change the old names below.

/** Draft id used by the free interpreter: the only id that had a Portuguese word of ours in it. */
export const draftIdFromV1 = id => (id === 'livre.editor' ? 'free.editor' : id);

/** { v: 1, exercicios: { id: { ok, t, em } }, quizzes, dias, ultima } -> version 2. Anything else comes back as it is. */
export function progressFromV1(raw) {
  if (!isPlainObject(raw) || raw.v !== 1) return raw;
  const exercises = isPlainObject(raw.exercicios) ? Object.entries(raw.exercicios) : [];
  return {
    v: 2,
    exercises: Object.fromEntries(
      exercises.map(([id, item]) => [id, isPlainObject(item) ? { ok: item.ok, tries: item.t, date: item.em } : item])
    ),
    quizzes: raw.quizzes,
    days: raw.dias,
    last: raw.ultima,
  };
}

/** Exported file { app, exportadoEm, progresso, rascunhos } -> current format. Anything else comes back as it is. */
export function exportFromV1(raw) {
  if (!isPlainObject(raw) || !isPlainObject(raw.progresso)) return raw;
  const drafts = isPlainObject(raw.rascunhos) ? Object.entries(raw.rascunhos) : [];
  return {
    app: raw.app,
    progress: progressFromV1(raw.progresso),
    drafts: Object.fromEntries(drafts.map(([id, code]) => [draftIdFromV1(id), code])),
  };
}

/**
 * Reads the text of an imported file. Never throws.
 * @returns {{ok:true, progress:object, discarded:number, drafts:object} | {ok:false, reason:string}}
 */
export function importProgress(text) {
  if (typeof text !== 'string') return { ok: false, reason: 'Arquivo inválido.' };
  if (text.length > LIMITS.fileSize)
    return { ok: false, reason: 'O arquivo é grande demais para ser um progresso do Código do Zero.' };
  let data;
  try {
    data = exportFromV1(JSON.parse(text));
  } catch {
    return { ok: false, reason: 'O arquivo não está no formato esperado (JSON).' };
  }
  if (!isPlainObject(data) || data.app !== APP || !isPlainObject(data.progress)) {
    return { ok: false, reason: 'Este arquivo não é um progresso exportado pelo Código do Zero.' };
  }
  const r = validateProgress(data.progress);
  if (!r.ok) return { ok: false, reason: r.reason };
  return { ok: true, progress: r.progress, discarded: r.discarded, drafts: validateDrafts(data.drafts) };
}

/** Merges two progresses without losing anything (used by the import). */
export function mergeProgress(a, b) {
  const pa = validateProgress(a).progress;
  const pb = validateProgress(b).progress;
  const exercises = { ...pa.exercises };
  for (const [id, item] of Object.entries(pb.exercises)) {
    const current = exercises[id];
    if (!current) {
      exercises[id] = item;
      continue;
    }
    const dates = [current.date, item.date].filter(Boolean).sort();
    exercises[id] = {
      ok: current.ok || item.ok,
      tries: Math.min(Math.max(current.tries, item.tries), LIMITS.attempts),
      date: dates[0] || null,
    };
  }
  const quizzes = { ...pb.quizzes };
  for (const [slug, date] of Object.entries(pa.quizzes)) {
    quizzes[slug] = quizzes[slug] && quizzes[slug] < date ? quizzes[slug] : date;
  }
  const days = [...new Set([...pa.days, ...pb.days])].sort().slice(-LIMITS.days);
  return validateProgress({ v: VERSION, exercises, quizzes, days, last: pa.last || pb.last }).progress;
}

/** Honest course hours: only whole hours already done, rounded down (minimum 1 if there is anything). */
export function estimatedHours(minutes) {
  if (!Number.isFinite(minutes) || minutes <= 0) return 0;
  return Math.max(1, Math.floor(minutes / 60));
}

/** Name for the certificate: text only, no line breaks, at most 60 characters. */
export function cleanName(text) {
  // eslint-disable-next-line no-control-regex -- removing control characters is the point
  const withoutControl = String(text ?? '').replace(/[\u0000-\u001f\u007f<>]/g, ' ');
  return withoutControl.replace(/\s+/g, ' ').trim().slice(0, 60);
}

export const isExerciseId = id => isValidExerciseId(id);
