export const MEAL_TYPES = ['BREAKFAST', 'LUNCH', 'DINNER', 'SNACK'] as const;

export type MealType = (typeof MEAL_TYPES)[number];

export const MEAL_LABELS: Record<MealType, string> = {
  BREAKFAST: 'Breakfast',
  LUNCH: 'Lunch',
  DINNER: 'Dinner',
  SNACK: 'Snacks',
};

/** Meal pre-selected by time of day when the user did not pick one (S06). */
export function defaultMealForHour(hour: number): MealType {
  if (hour >= 5 && hour < 11) {
    return 'BREAKFAST';
  }
  if (hour >= 11 && hour < 15) {
    return 'LUNCH';
  }
  if (hour >= 18 && hour < 22) {
    return 'DINNER';
  }
  return 'SNACK';
}
