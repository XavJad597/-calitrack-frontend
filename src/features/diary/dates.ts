/**
 * Diary days are plain local dates ("YYYY-MM-DD", the user's own day), never timestamps.
 * Weekday/month names are spelled out here so nothing depends on Intl being available.
 */
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];
const MONTHS_LONG = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const pad = (value: number) => String(value).padStart(2, '0');

export function toDateKey(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate(),
  )}`;
}

export function isDateKey(value: unknown): value is string {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value);
}

/** Local midnight of the given day. */
export function parseDateKey(key: string): Date {
  const [year = 1970, month = 1, day = 1] = key.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function addDays(key: string, days: number): string {
  const date = parseDateKey(key);
  date.setDate(date.getDate() + days);
  return toDateKey(date);
}

/** "Tue 17 Nov" */
export function formatShortDate(key: string): string {
  const date = parseDateKey(key);
  return `${WEEKDAYS[date.getDay()]} ${date.getDate()} ${
    MONTHS[date.getMonth()]
  }`;
}

/** "Today", "Yesterday", "Tomorrow", otherwise "Tue 17 Nov". */
export function describeDay(key: string, todayKey: string): string {
  if (key === todayKey) {
    return 'Today';
  }
  if (key === addDays(todayKey, -1)) {
    return 'Yesterday';
  }
  if (key === addDays(todayKey, 1)) {
    return 'Tomorrow';
  }
  return formatShortDate(key);
}

export function greetingForHour(hour: number): string {
  if (hour < 12) {
    return 'Good morning';
  }
  return hour < 18 ? 'Good afternoon' : 'Good evening';
}

/** "November 2026" for the calendar header; month is 0-based. */
export function formatMonthTitle(year: number, month: number): string {
  return `${MONTHS_LONG[month]} ${year}`;
}

/**
 * Cells of a month grid, Monday first: leading nulls pad to the first weekday,
 * then one "YYYY-MM-DD" per day. month is 0-based.
 */
export function monthGrid(year: number, month: number): (string | null)[] {
  const firstWeekdayMondayFirst = (new Date(year, month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (string | null)[] = Array(firstWeekdayMondayFirst).fill(null);
  for (let day = 1; day <= daysInMonth; day++) {
    cells.push(toDateKey(new Date(year, month, day)));
  }
  return cells;
}

/** "15 Jun 1995" (no weekday), for dates that are not part of a diary week. */
export function formatDayMonthYear(key: string): string {
  const date = parseDateKey(key);
  return `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}
