/** Allowlist sanitiser for editorial HTML saved from the admin editor. */
export function cleanHtml(html: string): string {
  return String(html || '')
    .replace(/<(script|style|iframe|object|embed|form|input|button|textarea|select|link|meta)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<(script|style|iframe|object|embed|form|input|button|textarea|select|link|meta)\b[^>]*\/?>/gi, '')
    .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/(href|src)\s*=\s*("|')\s*javascript:[^"']*\2/gi, '$1="#"')
    .replace(/(href|src)\s*=\s*"(?!(https?:|\/|#|mailto:|data:image\/))[^"]*"/gi, '$1="#"')
    .trim();
}
