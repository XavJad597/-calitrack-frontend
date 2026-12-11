import type { FoodBasis, FoodSummary, Portion } from './types';

/** Nutrition of an amount of food; null macros are unknown. */
export type Nutrition = {
  kcal: number;
  proteinG: number | null;
  carbsG: number | null;
  fatG: number | null;
};

type PerHundred = Pick<
  FoodSummary,
  'kcalPer100' | 'proteinPer100' | 'carbsPer100' | 'fatPer100'
>;

export const plainUnitLabel = (basis: FoodBasis) =>
  basis === 'ML' ? 'ml' : 'g';

/** Grams (or ml) for a quantity of a portion unit; portion null = plain g/ml. */
export function amountOf(portion: Portion | null, quantity: number): number {
  return portion ? portion.amount * quantity : quantity;
}

function scaled(per100: number | null, amount: number, decimals: number) {
  if (per100 === null) {
    return null;
  }
  const factor = 10 ** decimals;
  return Math.round(((per100 * amount) / 100) * factor) / factor;
}

/**
 * Same rounding as the server (whole kcal, macros to 0.1), so the preview in the app
 * equals what ends up in the diary.
 */
export function nutritionFor(food: PerHundred, amount: number): Nutrition {
  return {
    kcal: scaled(food.kcalPer100, amount, 0) ?? 0,
    proteinG: scaled(food.proteinPer100, amount, 1),
    carbsG: scaled(food.carbsPer100, amount, 1),
    fatG: scaled(food.fatPer100, amount, 1),
  };
}

/** Calories of the default portion, or of 100 g/ml when the food has none. */
export function kcalPerDefaultPortion(food: FoodSummary): number {
  return nutritionFor(food, food.defaultPortion?.amount ?? 100).kcal;
}

/** "1 cup" or "100 g". */
export function defaultPortionHint(food: FoodSummary): string {
  return food.defaultPortion?.label ?? `100 ${plainUnitLabel(food.basis)}`;
}

const KCAL_PER_GRAM = { protein: 4, carbs: 4, fat: 9 };
const MACRO_MISMATCH_TOLERANCE = 0.25;
const MACRO_MISMATCH_MIN_KCAL = 30;

/** False when the calories are far from what the macros add up to (spec S07 "Check values"). */
export function caloriesMatchMacros(food: PerHundred): boolean {
  const { proteinPer100, carbsPer100, fatPer100, kcalPer100 } = food;
  if (proteinPer100 === null || carbsPer100 === null || fatPer100 === null) {
    return true;
  }
  const fromMacros =
    proteinPer100 * KCAL_PER_GRAM.protein +
    carbsPer100 * KCAL_PER_GRAM.carbs +
    fatPer100 * KCAL_PER_GRAM.fat;
  const difference = Math.abs(kcalPer100 - fromMacros);
  return (
    difference <= MACRO_MISMATCH_MIN_KCAL ||
    difference <= fromMacros * MACRO_MISMATCH_TOLERANCE
  );
}
