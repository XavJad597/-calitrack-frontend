import {
  BMI_BANDS,
  bmiBandOf,
  bmiScalePosition,
  bmiScaleShares,
  calculateBmi,
} from '../src/features/progress/bmi';

describe('calculateBmi', () => {
  it('divides kg by metres squared and rounds to one decimal', () => {
    // 70.6 / 1.65^2 = 70.6 / 2.7225 = 25.93
    expect(calculateBmi(70.6, 165)).toBe(25.9);
    // 60 / 1.5^2 = 26.67
    expect(calculateBmi(60, 150)).toBe(26.7);
    // 72 / 1.8^2 = 22.22
    expect(calculateBmi(72, 180)).toBe(22.2);
  });

  it('is null without a usable weight or height', () => {
    expect(calculateBmi(0, 170)).toBeNull();
    expect(calculateBmi(70, 0)).toBeNull();
    expect(calculateBmi(-5, 170)).toBeNull();
    expect(calculateBmi(NaN, 170)).toBeNull();
  });
});

describe('bmiBandOf', () => {
  it.each([
    [17.3, 'underweight'],
    [18.4, 'underweight'],
    [18.5, 'normal'],
    [24.9, 'normal'],
    [25, 'overweight'],
    [25.9, 'overweight'],
    [29.9, 'overweight'],
    [30, 'obese'],
    [45, 'obese'],
  ])('puts %s in %s', (bmi, id) => {
    expect(bmiBandOf(bmi).id).toBe(id);
  });
});

describe('bmi scale', () => {
  it('maps 15 to the left end, 40 to the right end and clamps outside', () => {
    expect(bmiScalePosition(15)).toBe(0);
    expect(bmiScalePosition(40)).toBe(1);
    expect(bmiScalePosition(27.5)).toBeCloseTo(0.5);
    expect(bmiScalePosition(10)).toBe(0);
    expect(bmiScalePosition(60)).toBe(1);
  });

  it('sizes every band by its BMI range and fills the whole scale', () => {
    const shares = bmiScaleShares();
    // (18.5-15)/25, (25-18.5)/25, (30-25)/25, (40-30)/25
    expect(shares.map(item => item.share)[0]).toBeCloseTo(0.14);
    expect(shares.map(item => item.share)[1]).toBeCloseTo(0.26);
    expect(shares.map(item => item.share)[2]).toBeCloseTo(0.2);
    expect(shares.map(item => item.share)[3]).toBeCloseTo(0.4);
    expect(shares.reduce((sum, item) => sum + item.share, 0)).toBeCloseTo(1);
  });

  it('has a printed range for every band', () => {
    expect(BMI_BANDS.map(band => band.range)).toEqual([
      'under 18.5',
      '18.5 – 24.9',
      '25 – 29.9',
      '30 or more',
    ]);
  });
});
