// Minimal inline formatter for copy stored as plain strings.
// Escapes HTML, then turns **text** into <strong> and *text* into <em>. Nothing else is interpreted.

const ESCAPES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

export function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (ch) => ESCAPES[ch] ?? ch);
}

export function inline(text: string): string {
  return escapeHtml(text)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>');
}

/** The same string without emphasis markers, for attributes and metadata. */
export function plain(text: string): string {
  return text.replace(/\*\*([^*]+)\*\*/g, '$1').replace(/\*([^*]+)\*/g, '$1');
}

/** Like inline(), and keeps each part of an "A · B" name on one line so that a line never starts with the dot. */
export function unbroken(text: string): string {
  // The separator lives inside the preceding part, so a line can break after "·" but never start with it.
  const parts = text.split(' · ');
  // A heading without separators wraps normally (V3.1: long project titles).
  if (parts.length === 1) return inline(text);
  return parts
    .map((part, i) => `<span class="name-part">${inline(part)}${i < parts.length - 1 ? '&nbsp;·' : ''}</span>`)
    .join(' ');
}
