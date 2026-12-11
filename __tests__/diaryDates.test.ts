import {
  addDays,
  describeDay,
  formatShortDate,
  greetingForHour,
  isDateKey,
  monthGrid,
  toDateKey,
} from '../src/features/diary/dates';
import { defaultMealForHour } from '../src/types/meal';

describe('date keys', () => {
  it('formats a local date as YYYY-MM-DD with zero padding', () => {
    expect(toDateKey(new Date(2026, 0, 5))).toBe('2026-01-05');
  });

  it('moves across month and year boundaries', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
  });

  it('recognises only well-formed keys', () => {
    expect(isDateKey('2026-12-11')).toBe(true);
    expect(isDateKey('11-12-2026')).toBe(false);
    expect(isDateKey(undefined)).toBe(false);
  });
});

describe('day labels', () => {
  it('names today, yesterday and tomorrow, else the short date', () => {
    expect(describeDay('2026-12-11', '2026-12-11')).toBe('Today');
    expect(describeDay('2026-12-10', '2026-12-11')).toBe('Yesterday');
    expect(describeDay('2026-12-12', '2026-12-11')).toBe('Tomorrow');
    expect(describeDay('2026-11-17', '2026-12-11')).toBe('Tue 17 Nov');
  });

  it('formats the short date', () => {
    expect(formatShortDate('2026-12-11')).toBe('Fri 11 Dec');
  });

  it('greets by time of day', () => {
    expect(greetingForHour(9)).toBe('Good morning');
    expect(greetingForHour(14)).toBe('Good afternoon');
    expect(greetingForHour(20)).toBe('Good evening');
  });
});

describe('month grid', () => {
  it('pads to Monday and lists every day', () => {
    // 1 Dec 2026 is a Tuesday: one blank cell first, 31 days after it.
    const cells = monthGrid(2026, 11);
    expect(cells[0]).toBeNull();
    expect(cells[1]).toBe('2026-12-01');
    expect(cells).toHaveLength(32);
    expect(cells[cells.length - 1]).toBe('2026-12-31');
  });
});

describe('default meal', () => {
  it('picks the meal that fits the hour', () => {
    expect(defaultMealForHour(8)).toBe('BREAKFAST');
    expect(defaultMealForHour(12)).toBe('LUNCH');
    expect(defaultMealForHour(16)).toBe('SNACK');
    expect(defaultMealForHour(19)).toBe('DINNER');
    expect(defaultMealForHour(2)).toBe('SNACK');
  });
});
