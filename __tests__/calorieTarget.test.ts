import {
  calculateBmr,
  calculateTarget,
  formatKcal,
  isBelowFloor,
  macroTargets,
} from '../src/features/onboarding/calorieTarget';
import type { ProfileInputs } from '../src/features/onboarding/types';

const base: ProfileInputs = {
  sex: 'female',
  dateOfBirth: '1996-01-01',
  heightCm: 165,
  weightKg: 65,
  activityLevel: 'moderate',
  objective: 'lose',
};

describe('calorie target (Mifflin-St Jeor, spec 2.2)', () => {
  it('BMR for a woman: 10w + 6.25h - 5a - 161', () => {
    // 650 + 1031.25 - 150 - 161
    expect(calculateBmr('female', 30, 165, 65)).toBeCloseTo(1370.25, 5);
  });

  it('BMR for a man adds 5 instead of subtracting 161', () => {
    // 800 + 1125 - 125 + 5
    expect(calculateBmr('male', 25, 180, 80)).toBe(1805);
  });

  it('female, moderate (x1.55), lose (-500): 1623.9 rounds to 1620', () => {
    const result = calculateTarget(base, 30);
    expect(result.tdee).toBeCloseTo(2123.8875, 4);
    expect(result.kcal).toBe(1620);
    expect(result.floorApplied).toBe(false);
  });

  it('male, sedentary (x1.2), maintain (0): 2166 rounds to 2170', () => {
    const result = calculateTarget(
      {
        ...base,
        sex: 'male',
        heightCm: 180,
        weightKg: 80,
        activityLevel: 'sedentary',
        objective: 'maintain',
      },
      25,
    );
    expect(result.kcal).toBe(2170);
  });

  it('male, very active (x1.725), gain (+300): 3003.9 rounds to 3000', () => {
    const result = calculateTarget(
      {
        ...base,
        sex: 'male',
        heightCm: 170,
        weightKg: 70,
        activityLevel: 'very',
        objective: 'gain',
      },
      40,
    );
    expect(result.kcal).toBe(3000);
  });

  it('never suggests below the safe floor (1,200 female)', () => {
    const result = calculateTarget(
      { ...base, heightCm: 150, weightKg: 45, activityLevel: 'sedentary' },
      50,
    );
    expect(result.kcal).toBe(1200);
    expect(result.floorApplied).toBe(true);
  });

  it('floor for men is 1,500', () => {
    const result = calculateTarget(
      {
        ...base,
        sex: 'male',
        heightCm: 150,
        weightKg: 45,
        activityLevel: 'sedentary',
      },
      60,
    );
    expect(result.kcal).toBe(1500);
    expect(result.floorApplied).toBe(true);
  });

  it('isBelowFloor compares against the floor of that sex', () => {
    expect(isBelowFloor(1199, 'female')).toBe(true);
    expect(isBelowFloor(1200, 'female')).toBe(false);
    expect(isBelowFloor(1400, 'male')).toBe(true);
    expect(isBelowFloor(1500, 'male')).toBe(false);
  });

  it('macros: 25% protein, 45% carbs (4 kcal/g), 30% fat (9 kcal/g)', () => {
    expect(macroTargets(2000)).toEqual({
      proteinG: 125,
      carbsG: 225,
      fatG: 67,
    });
  });

  it('formats thousands with a comma', () => {
    expect(formatKcal(1750)).toBe('1,750');
    expect(formatKcal(999)).toBe('999');
    expect(formatKcal(12345)).toBe('12,345');
  });
});
