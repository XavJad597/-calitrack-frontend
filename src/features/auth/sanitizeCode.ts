/** Keeps digits only and cuts to `length`. Makes pasting "123 456" work. */
export function sanitizeCode(raw: string, length = 6): string {
  return raw.replace(/\D/g, '').slice(0, length);
}
