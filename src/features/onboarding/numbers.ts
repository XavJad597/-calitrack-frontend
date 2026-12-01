/** "72,5" and "72.5" -> 72.5. Anything that is not a plain number -> null. */
export function parseDecimal(value: string): number | null {
  const trimmed = value.trim();
  if (!/^\d+([.,]\d+)?$/.test(trimmed)) {
    return null;
  }
  return Number(trimmed.replace(',', '.'));
}
