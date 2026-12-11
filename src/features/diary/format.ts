/** 1240 -> "1,240" (whole number, thousands separator). */
export function formatKcal(value: number): string {
  return Math.round(value)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/** 37.5 -> "37.5", 40 -> "40"; unknown values show as a dash. */
export function formatGrams(value: number | null, decimals = 0): string {
  if (value === null) {
    return '–';
  }
  return Number(value.toFixed(decimals)).toString();
}

/** Quantity without trailing zeros: 1.5 -> "1.5", 2 -> "2". */
export function formatQuantity(value: number): string {
  return Number(value.toFixed(2)).toString();
}
