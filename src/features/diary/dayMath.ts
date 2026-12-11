import { MEAL_TYPES, type MealType } from '../../types/meal';
import { formatQuantity } from './format';
import type { DiaryDay, DiaryEntry, DiaryTotals } from './types';

export function entriesByMeal(
  entries: DiaryEntry[],
): Record<MealType, DiaryEntry[]> {
  const grouped = Object.fromEntries(
    MEAL_TYPES.map(meal => [meal, [] as DiaryEntry[]]),
  ) as Record<MealType, DiaryEntry[]>;
  entries.forEach(entry => grouped[entry.meal].push(entry));
  return grouped;
}

export const kcalOf = (entries: DiaryEntry[]) =>
  entries.reduce((sum, entry) => sum + entry.kcal, 0);

/**
 * The day without some entries, totals adjusted to match. Used while a deleted entry waits for its
 * undo window, so the lists and the totals agree without waiting for the server.
 */
export function withoutEntries(day: DiaryDay, hiddenIds: number[]): DiaryDay {
  if (hiddenIds.length === 0) {
    return day;
  }
  const hidden = day.entries.filter(entry => hiddenIds.includes(entry.id));
  const totals: DiaryTotals = {
    kcal: day.totals.kcal - kcalOf(hidden),
    proteinG: day.totals.proteinG - sumOf(hidden, 'proteinG'),
    carbsG: day.totals.carbsG - sumOf(hidden, 'carbsG'),
    fatG: day.totals.fatG - sumOf(hidden, 'fatG'),
  };
  return {
    ...day,
    entries: day.entries.filter(entry => !hiddenIds.includes(entry.id)),
    totals,
  };
}

function sumOf(
  entries: DiaryEntry[],
  macro: 'proteinG' | 'carbsG' | 'fatG',
): number {
  return entries.reduce((sum, entry) => sum + (entry[macro] ?? 0), 0);
}

/** "1.5 × 1 cup", "1 roti", "200 g". */
export function describePortion(entry: DiaryEntry): string {
  const quantity = formatQuantity(entry.quantity);
  if (entry.portionId === null) {
    return `${quantity} ${entry.portionLabel}`;
  }
  return entry.quantity === 1
    ? entry.portionLabel
    : `${quantity} × ${entry.portionLabel}`;
}
