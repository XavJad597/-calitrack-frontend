export type DobResult =
  | { ok: true; iso: string }
  | { ok: false; error: string };

const pad = (n: number) => String(n).padStart(2, '0');

export const toIsoDate = (date: Date): string =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

/** Day, month and year as typed by the user -> ISO date, or a message. */
export function parseDateOfBirth(
  day: string,
  month: string,
  year: string,
  today: Date,
): DobResult {
  if (
    !/^\d{1,2}$/.test(day) ||
    !/^\d{1,2}$/.test(month) ||
    !/^\d{4}$/.test(year)
  ) {
    return {
      ok: false,
      error: 'Enter your date of birth as day, month and year',
    };
  }
  const d = Number(day);
  const m = Number(month);
  const y = Number(year);
  if (y < 1900) {
    return { ok: false, error: 'Enter a year from 1900 onwards' };
  }
  const check = new Date(Date.UTC(y, m - 1, d));
  const exists =
    check.getUTCFullYear() === y &&
    check.getUTCMonth() === m - 1 &&
    check.getUTCDate() === d;
  if (!exists) {
    return { ok: false, error: 'That date does not exist' };
  }
  const iso = `${year}-${pad(m)}-${pad(d)}`;
  if (iso > toIsoDate(today)) {
    return { ok: false, error: 'Your date of birth can not be in the future' };
  }
  return { ok: true, iso };
}

/** Whole years on `today` for a YYYY-MM-DD birth date. */
export function ageOn(isoDate: string, today: Date): number {
  const [y = 0, m = 0, d = 0] = isoDate.split('-').map(Number);
  let age = today.getFullYear() - y;
  const month = today.getMonth() + 1;
  if (month < m || (month === m && today.getDate() < d)) {
    age -= 1;
  }
  return age;
}

export const MINIMUM_AGE = 18;
