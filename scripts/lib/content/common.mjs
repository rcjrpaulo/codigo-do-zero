// What more than one content reader uses.

/** Address: unaccented lowercase letters, numbers and hyphens. */
export const RE_SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const hasText = blocks => blocks.some(b => b.type === 'code' || b.lines.some(l => l.trim() !== ''));
