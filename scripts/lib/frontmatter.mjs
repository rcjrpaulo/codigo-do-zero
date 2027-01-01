// Front matter: a very small subset of YAML, on purpose.
//   key: value              (text; surrounding double quotes are optional and removed)
//   key:                    (list)
//     - item
//     - another item
// No nested objects, anchors or multi-line values. Anything beyond this is an error.

export class ContentError extends Error {
  constructor(file, message, line) {
    super(`${file}${line ? `:${line}` : ''}: ${message}`);
    this.file = file;
  }
}

function stripQuotes(v) {
  const t = v.trim();
  if (t.length >= 2 && t.startsWith('"') && t.endsWith('"')) return t.slice(1, -1).replace(/\\"/g, '"');
  return t;
}

/** @returns {{meta: Record<string, string|string[]>, body: string, bodyLine: number}} */
export function splitFrontMatter(text, file = '<text>') {
  const lines = String(text).replace(/\r\n?/g, '\n').split('\n');
  if (lines[0].trim() !== '---')
    throw new ContentError(file, 'the file must start with a "---" line (front matter)', 1);
  const end = lines.indexOf('---', 1);
  if (end === -1) throw new ContentError(file, 'front matter without the closing "---" line', 1);
  const meta = Object.create(null);
  let currentList = null;
  for (let i = 1; i < end; i += 1) {
    const line = lines[i];
    if (line.trim() === '' || line.trim().startsWith('#')) continue;
    const item = /^\s+-\s+(.*)$/.exec(line);
    if (item) {
      if (!currentList) throw new ContentError(file, 'list item without a key before it', i + 1);
      const value = stripQuotes(item[1]);
      if (!value) throw new ContentError(file, 'empty list item', i + 1);
      meta[currentList].push(value);
      continue;
    }
    const par = /^([a-z][a-z0-9-]*):(.*)$/.exec(line);
    if (!par) throw new ContentError(file, `invalid front matter line: "${line}"`, i + 1);
    const [, key, rest] = par;
    if (key in meta) throw new ContentError(file, `repeated front matter key: ${key}`, i + 1);
    if (rest.trim() === '') {
      meta[key] = [];
      currentList = key;
    } else {
      meta[key] = stripQuotes(rest);
      currentList = null;
    }
  }
  return { meta: { ...meta }, body: lines.slice(end + 1).join('\n'), bodyLine: end + 2 };
}

const refuseIf = (condition, file, message) => {
  if (condition) throw new ContentError(file, message);
};

function dateExists(text) {
  const d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  if (!d) return false;
  const [year, month, day] = d.slice(1).map(Number);
  const dt = new Date(Date.UTC(year, month - 1, day));
  return dt.getUTCMonth() === month - 1 && dt.getUTCDate() === day;
}

/** One reader per field type: checks the front matter text and returns the converted value. */
const READERS = {
  list(value, rule, key, file) {
    refuseIf(!Array.isArray(value), file, `"${key}" must be a list (items on lines "  - item")`);
    refuseIf(rule.min && value.length < rule.min, file, `"${key}" needs at least ${rule.min} item(s)`);
    return value;
  },
  integer(value, { min = -Infinity, max = Infinity }, key, file) {
    refuseIf(!/^\d+$/.test(value), file, `"${key}" must be an integer`);
    const n = Number(value);
    refuseIf(n < min || n > max, file, `"${key}" must be between ${min} and ${max}`);
    return n;
  },
  options(value, rule, key, file) {
    refuseIf(!rule.options.includes(value), file, `"${key}" must be one of: ${rule.options.join(', ')}`);
    return value;
  },
  date(value, rule, key, file) {
    refuseIf(!dateExists(value), file, `"${key}" must be a valid date in the format YYYY-MM-DD`);
    return value;
  },
  text(value, rule, key, file) {
    const size = `"${key}" has ${value.length} characters`;
    refuseIf(rule.max && value.length > rule.max, file, `${size}; the maximum is ${rule.max}`);
    refuseIf(rule.min && value.length < rule.min, file, `${size}; the minimum is ${rule.min}`);
    return value;
  },
};

/**
 * Checks the front matter keys against a schema.
 * schema: { key: { type: 'text'|'list'|'integer'|'options'|'date', required?: bool, options?: string[], max?: number, min?: number } }
 */
export function validateMeta(meta, schema, file) {
  for (const key of Object.keys(meta)) {
    refuseIf(
      !Object.hasOwn(schema, key),
      file,
      `unknown front matter key: "${key}" (accepted: ${Object.keys(schema).join(', ')})`
    );
  }
  const output = {};
  for (const [key, rule] of Object.entries(schema)) {
    const value = meta[key];
    if (value === undefined) {
      refuseIf(rule.required, file, `missing required key "${key}" in the front matter`);
      continue;
    }
    refuseIf(rule.type !== 'list' && Array.isArray(value), file, `"${key}" must be a single value, not a list`);
    output[key] = READERS[rule.type](value, rule, key, file);
  }
  return output;
}
