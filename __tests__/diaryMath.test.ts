import {
  describePortion,
  entriesByMeal,
  kcalOf,
  withoutEntries,
} from '../src/features/diary/dayMath';
import { formatGrams, formatKcal } from '../src/features/diary/format';
import type { DiaryDay, DiaryEntry } from '../src/features/diary/types';
import {
  amountOf,
  caloriesMatchMacros,
  nutritionFor,
} from '../src/features/food/nutrition';
import { checkQuantity } from '../src/features/food/quantity';
import type { Portion } from '../src/features/food/types';

const entry = (overrides: Partial<DiaryEntry>): DiaryEntry => ({
  id: 1,
  date: '2026-12-11',
  meal: 'LUNCH',
  foodId: 3,
  portionId: 7,
  quantity: 1,
  amount: 250,
  foodName: 'Roti kip',
  portionLabel: '1 roti',
  kcal: 500,
  proteinG: 20,
  carbsG: 60,
  fatG: 10,
  ...overrides,
});

const ROTI: Portion = { id: 7, label: '1 roti', amount: 250, isDefault: true };

describe('day math', () => {
  it('groups entries per meal and sums calories', () => {
    const lunch = entry({ id: 1 });
    const dinner = entry({ id: 2, meal: 'DINNER', kcal: 300 });

    const grouped = entriesByMeal([lunch, dinner]);

    expect(grouped.LUNCH).toEqual([lunch]);
    expect(grouped.BREAKFAST).toEqual([]);
    expect(kcalOf([lunch, dinner])).toBe(800);
  });

  it('removes hidden entries and their totals, skipping unknown macros', () => {
    const kept = entry({ id: 1 });
    const hidden = entry({
      id: 2,
      kcal: 300,
      proteinG: null,
      carbsG: 40,
      fatG: 5,
    });
    const day: DiaryDay = {
      date: '2026-12-11',
      entries: [kept, hidden],
      totals: { kcal: 800, proteinG: 20, carbsG: 100, fatG: 15 },
    };

    const result = withoutEntries(day, [2]);

    expect(result.entries).toEqual([kept]);
    expect(result.totals).toEqual({
      kcal: 500,
      proteinG: 20,
      carbsG: 60,
      fatG: 10,
    });
  });

  it('returns the same day when nothing is hidden', () => {
    const day: DiaryDay = {
      date: '2026-12-11',
      entries: [],
      totals: { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 },
    };
    expect(withoutEntries(day, [])).toBe(day);
  });

  it('describes the logged portion', () => {
    expect(describePortion(entry({ quantity: 1 }))).toBe('1 roti');
    expect(
      describePortion(entry({ quantity: 1.5, portionLabel: '1 cup' })),
    ).toBe('1.5 × 1 cup');
    expect(
      describePortion(
        entry({ portionId: null, quantity: 200, portionLabel: 'g' }),
      ),
    ).toBe('200 g');
  });
});

describe('formatting', () => {
  it('formats kcal with a thousands separator and grams without trailing zeros', () => {
    expect(formatKcal(1240.4)).toBe('1,240');
    expect(formatKcal(0)).toBe('0');
    expect(formatGrams(37.5, 1)).toBe('37.5');
    expect(formatGrams(40, 1)).toBe('40');
    expect(formatGrams(null)).toBe('–');
  });
});

describe('nutrition preview (same rounding as the server)', () => {
  const rice = {
    kcalPer100: 130,
    proteinPer100: 2.7,
    carbsPer100: 28.2,
    fatPer100: 0.3,
  };

  it('scales per-100 values to the amount', () => {
    expect(nutritionFor(rice, 237)).toEqual({
      kcal: 308,
      proteinG: 6.4,
      carbsG: 66.8,
      fatG: 0.7,
    });
  });

  it('keeps unknown macros unknown', () => {
    expect(
      nutritionFor({ ...rice, proteinPer100: null }, 100).proteinG,
    ).toBeNull();
  });

  it('multiplies a portion by the quantity, or uses the quantity as grams', () => {
    expect(amountOf(ROTI, 1.5)).toBe(375);
    expect(amountOf(null, 200)).toBe(200);
  });

  it('flags calories that do not match the macros', () => {
    expect(caloriesMatchMacros(rice)).toBe(true);
    expect(caloriesMatchMacros({ ...rice, kcalPer100: 600 })).toBe(false);
    expect(caloriesMatchMacros({ ...rice, fatPer100: null })).toBe(true);
  });
});

describe('quantity check', () => {
  it('accepts a number with a comma or a dot', () => {
    expect(checkQuantity('1,5', ROTI)).toEqual({ value: 1.5 });
    expect(checkQuantity('200', null)).toEqual({ value: 200 });
  });

  it('rejects text, zero, three decimals and too much', () => {
    expect(checkQuantity('abc', null)).toHaveProperty('error');
    expect(checkQuantity('0', null)).toHaveProperty('error');
    expect(checkQuantity('1.234', null)).toHaveProperty('error');
    expect(checkQuantity('30000', null)).toHaveProperty('error');
    expect(checkQuantity('9000', ROTI)).toHaveProperty('error');
  });
});
