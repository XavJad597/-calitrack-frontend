export type BmiBandId = 'underweight' | 'normal' | 'overweight' | 'obese';

export type BmiBand = {
  id: BmiBandId;
  label: string;
  /** Printed next to the label so the band never relies on colour alone. */
  range: string;
  /** First BMI value of the band (inclusive) and first value of the next band. */
  from: number;
  to: number;
};

const UNDERWEIGHT: BmiBand = {
  id: 'underweight',
  label: 'Underweight',
  range: 'under 18.5',
  from: -Infinity,
  to: 18.5,
};
const NORMAL: BmiBand = {
  id: 'normal',
  label: 'Normal',
  range: '18.5 – 24.9',
  from: 18.5,
  to: 25,
};
const OVERWEIGHT: BmiBand = {
  id: 'overweight',
  label: 'Overweight',
  range: '25 – 29.9',
  from: 25,
  to: 30,
};
const OBESE: BmiBand = {
  id: 'obese',
  label: 'Obese',
  range: '30 or more',
  from: 30,
  to: Infinity,
};

// WHO adult bands; obesity classes I-III are shown as one band.
export const BMI_BANDS: readonly BmiBand[] = [
  UNDERWEIGHT,
  NORMAL,
  OVERWEIGHT,
  OBESE,
];

export const BMI_SCALE_MIN = 15;
export const BMI_SCALE_MAX = 40;

/** kg / m², one decimal. Null when weight or height is not a positive number. */
export function calculateBmi(
  weightKg: number,
  heightCm: number,
): number | null {
  if (!(weightKg > 0) || !(heightCm > 0)) {
    return null;
  }
  const heightM = heightCm / 100;
  return Math.round((weightKg / (heightM * heightM)) * 10) / 10;
}

/** The band is picked from the rounded value, so the number shown and its band always agree. */
export function bmiBandOf(bmi: number): BmiBand {
  return BMI_BANDS.find(band => bmi >= band.from && bmi < band.to) ?? OBESE;
}

const clampToScale = (bmi: number) =>
  Math.min(BMI_SCALE_MAX, Math.max(BMI_SCALE_MIN, bmi));

/** Where a BMI sits on the drawn scale: 0 = left end, 1 = right end. */
export function bmiScalePosition(bmi: number): number {
  return (clampToScale(bmi) - BMI_SCALE_MIN) / (BMI_SCALE_MAX - BMI_SCALE_MIN);
}

/** Width of each band on the drawn scale, as a share of the whole scale. */
export function bmiScaleShares(): { band: BmiBand; share: number }[] {
  return BMI_BANDS.map(band => ({
    band,
    share:
      (clampToScale(band.to) - clampToScale(band.from)) /
      (BMI_SCALE_MAX - BMI_SCALE_MIN),
  }));
}
