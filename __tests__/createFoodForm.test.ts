import {
  createFoodSchema,
  emptyCreateFoodForm,
  toCreateFoodRequest,
  type CreateFoodForm,
} from '../src/features/food/createFoodForm';

const valid: CreateFoodForm = {
  ...emptyCreateFoodForm,
  name: 'Roti',
  kcal: '250',
};

function errorsFor(values: CreateFoodForm) {
  const result = createFoodSchema.safeParse(values);
  const errors: Record<string, string> = {};
  if (!result.success) {
    result.error.issues.forEach(issue => {
      errors[String(issue.path[0])] ??= issue.message;
    });
  }
  return errors;
}

describe('createFoodSchema', () => {
  it('accepts name and calories only', () => {
    expect(errorsFor(valid)).toEqual({});
  });

  it('requires name and calories', () => {
    const errors = errorsFor(emptyCreateFoodForm);
    expect(errors.name).toBe('Enter a name');
    expect(errors.kcal).toBe('Enter the calories');
  });

  it('rejects implausible calories', () => {
    expect(errorsFor({ ...valid, kcal: '1200' }).kcal).toMatch(/1,000 kcal/);
  });

  it('rejects text and many decimals', () => {
    expect(errorsFor({ ...valid, kcal: 'abc' }).kcal).toBe('Enter a number');
    expect(errorsFor({ ...valid, kcal: '2.555' }).kcal).toBe(
      'Use at most two decimals',
    );
  });

  it('rejects macros adding up to more than 100 g', () => {
    const errors = errorsFor({
      ...valid,
      protein: '50',
      carbs: '40',
      fat: '20',
    });
    expect(errors.protein).toMatch(/more than 100 g/);
  });

  it('needs portion name and amount together', () => {
    expect(errorsFor({ ...valid, servingLabel: '1 roti' }).servingAmount).toBe(
      'Enter the amount',
    );
    expect(errorsFor({ ...valid, servingAmount: '80' }).servingLabel).toMatch(
      /Enter a name/,
    );
  });

  it('rejects a zero portion amount', () => {
    const errors = errorsFor({
      ...valid,
      servingLabel: '1 roti',
      servingAmount: '0',
    });
    expect(errors.servingAmount).toBe('Enter an amount above 0');
  });

  it('rejects the same name for serving and local portion', () => {
    const errors = errorsFor({
      ...valid,
      servingLabel: '1 Roti',
      servingAmount: '80',
      portionLabel: '1 roti',
      portionAmount: '90',
    });
    expect(errors.portionLabel).toMatch(/different name/);
  });
});

describe('toCreateFoodRequest', () => {
  it('turns empty optionals into null', () => {
    expect(toCreateFoodRequest(valid)).toEqual({
      name: 'Roti',
      brand: null,
      basis: 'G',
      kcalPer100: 250,
      proteinPer100: null,
      carbsPer100: null,
      fatPer100: null,
      share: false,
      barcode: null,
      portions: [],
    });
  });

  it('reads comma decimals and trims text', () => {
    const request = toCreateFoodRequest({
      ...valid,
      name: '  Roti  ',
      brand: ' Home ',
      protein: '7,5',
      servingLabel: ' 1 roti ',
      servingAmount: '80',
      portionLabel: '1 bowl',
      portionAmount: '250,5',
    });
    expect(request.name).toBe('Roti');
    expect(request.brand).toBe('Home');
    expect(request.proteinPer100).toBe(7.5);
    expect(request.portions).toEqual([
      { label: '1 roti', amount: 80 },
      { label: '1 bowl', amount: 250.5 },
    ]);
  });

  it('shares a barcode product even when the toggle is off', () => {
    const request = toCreateFoodRequest(valid, '12345678');
    expect(request.share).toBe(true);
    expect(request.barcode).toBe('12345678');
  });
});
