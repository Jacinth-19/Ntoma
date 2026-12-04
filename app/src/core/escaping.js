// Single source of truth for HTML escaping.
// Every value that reaches an innerHTML template MUST pass through here.

const MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** Escape a value for use inside HTML text or a quoted attribute. */
export function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => MAP[c]);
}

/**
 * Escape a value that will be used inside a single-quoted JavaScript string
 * within an inline HTML handler. Prefer data-* attributes + event delegation;
 * this exists only for the few places where that is not practical.
 */
export function escAttr(value) {
  return esc(String(value ?? '').replace(/\\/g, '\\\\').replace(/'/g, "\\'"));
}

/** Only allow data: image URLs or same-origin/absolute image URLs we produced. */
export function safeImageSrc(src) {
  const s = String(src || '');
  if (/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(s)) return s;
  if (/^blob:/.test(s)) return s;
  if (/^https:\/\//.test(s)) return s;
  return '';
}

/** Escape a value for use in a CSS class token list. */
export function cssToken(value) {
  return String(value ?? '').replace(/[^a-zA-Z0-9_-]/g, '-');
}
