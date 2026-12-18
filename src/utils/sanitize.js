export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function sanitizeImageSrc(value) {
  const src = String(value ?? '').trim();
  if (!src) return '';

  const allowed = /^(https?:\/\/|\/|\.\/|\.\.\/)/i;
  return allowed.test(src) ? src : '';
}

export function toSafeNumber(value, fallback = 0) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}