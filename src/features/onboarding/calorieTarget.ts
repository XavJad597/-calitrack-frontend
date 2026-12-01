import type { ActivityLevel, Objective, ProfileInputs, Sex } from './types';

/**
 * Calorie target (spec §2.2): Mifflin-St Jeor BMR x activity factor,
 * then lose -500 / maintain 0 / gain +300 kcal, never suggested below the safe floor.
 */
export const ACTIVITY_LEVELS: readonly {
  id: ActivityLevel;
  factor: number;
  title: string;
  example: string;
}[] = [
  {
    id: 'sedentary',
    factor: 1.2,
    title: 'Sedentary',
    example: 'Desk job, little exercise',
  },
  {
    id: 'light',
    factor: 1.375,
    title: 'Lightly active',
    example: 'Light exercise 1-3 days a week',
  },
  {
    id: 'moderate',
    factor: 1.55,
    title: 'Moderately active',
    example: 'Exercise 3-5 days a week',
  },
  {
    id: 'very',
    factor: 1.725,
    title: 'Very active',
    example: 'Hard exercise 6-7 days a week',
  },
  {
    id: 'extra',
    factor: 1.9,
    title: 'Extra active',
    example: 'Physical job plus daily training',
  },
];

export const OBJECTIVES: readonly {
  id: Objective;
  deltaKcal: number;
  title: string;
  description: string;
}[] = [
  {
    id: 'lose',
    deltaKcal: -500,
    title: 'Lose weight',
    description: 'About 500 kcal below what you burn',
  },
  {
    id: 'maintain',
    deltaKcal: 0,
    title: 'Maintain weight',
    description: 'Eat what you burn',
  },
  {
    id: 'gain',
    deltaKcal: 300,
    title: 'Gain weight',
    description: 'About 300 kcal above what you burn',
  },
];

/** Below this we warn (not block) - spec §2.2. */
export const SAFE_FLOOR_KCAL: Record<Sex, number> = {
  female: 1200,
  male: 1500,
};

/** Macro split of the calories. An assumption (not in the spec): 25 / 45 / 30 %. */
const SHARES = { protein: 0.25, carbs: 0.45, fat: 0.3 } as const;

export type TargetResult = {
  bmr: number;
  tdee: number;
  /** Suggested kcal/day: rounded to 10, raised to the floor when needed. */
  kcal: number;
  floorApplied: boolean;
};

export type MacroTargets = { proteinG: number; carbsG: number; fatG: number };

export function calculateBmr(
  sex: Sex,
  ageYears: number,
  heightCm: number,
  weightKg: number,
): number {
  return (
    10 * weightKg + 6.25 * heightCm - 5 * ageYears + (sex === 'male' ? 5 : -161)
  );
}

export function calculateTarget(
  inputs: ProfileInputs,
  ageYears: number,
): TargetResult {
  const activity = ACTIVITY_LEVELS.find(a => a.id === inputs.activityLevel);
  const objective = OBJECTIVES.find(o => o.id === inputs.objective);
  if (!activity || !objective) {
    throw new Error('Unknown activity level or objective');
  }
  const bmr = calculateBmr(
    inputs.sex,
    ageYears,
    inputs.heightCm,
    inputs.weightKg,
  );
  const tdee = bmr * activity.factor;
  const raw = tdee + objective.deltaKcal;
  const floor = SAFE_FLOOR_KCAL[inputs.sex];
  const floorApplied = raw < floor;
  const kcal = Math.round(Math.max(raw, floor) / 10) * 10;
  return { bmr, tdee, kcal, floorApplied };
}

export const isBelowFloor = (kcal: number, sex: Sex): boolean =>
  kcal < SAFE_FLOOR_KCAL[sex];

export function macroTargets(kcal: number): MacroTargets {
  return {
    proteinG: Math.round((kcal * SHARES.protein) / 4),
    carbsG: Math.round((kcal * SHARES.carbs) / 4),
    fatG: Math.round((kcal * SHARES.fat) / 9),
  };
}

/** 1750 -> "1,750" */
export const formatKcal = (kcal: number): string =>
  String(Math.round(kcal)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
