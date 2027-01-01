// The project's only escaper. Used in the build (Node) and in the browser.
const COURSE_MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** Escapes text for use in HTML content and in quoted attribute values. */
export function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, c => COURSE_MAP[c]);
}

/**
 * Returns the URL only if it is of an allowed kind; otherwise returns null.
 * Allowed: internal path ("/..."), anchor ("#..."), https://, http:// and mailto:.
 * A double slash ("//host") and any other scheme (javascript:, data:, vbscript:) are refused.
 */
export function safeUrl(url) {
  if (typeof url !== 'string') return null;
  const clean = url.trim();
  if (!clean || clean.length > 2000) return null;
  // Control characters and spaces inside the scheme are a classic trick ("java\nscript:").
  // eslint-disable-next-line no-control-regex -- looking for control characters is the point
  if (/[\u0000-\u001f\u007f]/.test(clean)) return null;
  if (clean.startsWith('#')) return clean;
  if (clean.startsWith('/')) return clean.startsWith('//') || clean.startsWith('/\\') ? null : clean;
  if (/^https?:\/\/[^\s/?#]+/i.test(clean)) return clean;
  if (/^mailto:[^\s]+@[^\s]+$/i.test(clean)) return clean;
  return null;
}

/** JSON that is safe to put inside <script type="application/json"> or JSON-LD. */
export function jsonForHtml(data) {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}
