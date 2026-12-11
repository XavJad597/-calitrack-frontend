import type { MealType } from '../../types/meal';

/** One logged food: name, portion label and nutrition are the snapshot from when it was logged. */
export type DiaryEntry = {
  id: number;
  date: string;
  meal: MealType;
  /** null once the food was removed from the catalogue (the entry can then only be deleted). */
  foodId: number | null;
  portionId: number | null;
  quantity: number;
  amount: number | null;
  foodName: string;
  portionLabel: string;
  kcal: number;
  proteinG: number | null;
  carbsG: number | null;
  fatG: number | null;
};

export type DiaryTotals = {
  kcal: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
};

export type DiaryDay = {
  date: string;
  entries: DiaryEntry[];
  totals: DiaryTotals;
};

/** portionId null = plain grams/ml and quantity is the amount itself. */
export type EntryChange = {
  meal: MealType;
  portionId: number | null;
  quantity: number;
};

export type NewEntry = EntryChange & {
  date: string;
  foodId: number;
};
