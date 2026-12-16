import { z } from 'zod';
import { parseDecimal } from '../onboarding/numbers';
import type { FoodBasis } from './types';

// Same limits as the backend (CreateFoodRequest).
const MAX_NAME = 120;
const MAX_BRAND = 80;
const MAX_PORTION_LABEL = 40;
const MAX_KCAL_PER_100 = 1000;
const MAX_MACRO_PER_100 = 100;
const MAX_PORTION_AMOUNT = 20000;

/** Everything the form holds is text, so half-typed numbers never get lost. */
export const createFoodSchema = z
  .object({
    name: z.string(),
    brand: z.string(),
    basis: z.enum(['G', 'ML']),
    kcal: z.string(),
    protein: z.string(),
    carbs: z.string(),
    fat: z.string(),
    servingLabel: z.string(),
    servingAmount: z.string(),
    portionLabel: z.string(),
    portionAmount: z.string(),
    share: z.boolean(),
  })
  .superRefine((values, context) => {
    const problem = (path: keyof CreateFoodForm, message: string | null) => {
      if (message) {
        context.addIssue({ code: 'custom', path: [path], message });
      }
    };

    problem('name', textProblem(values.name, 'Enter a name', MAX_NAME, 'Name'));
    problem('brand', lengthProblem(values.brand, MAX_BRAND, 'Brand'));
    problem(
      'kcal',
      numberProblem(values.kcal, {
        required: 'Enter the calories',
        max: MAX_KCAL_PER_100,
        maxMessage: 'That is more than 1,000 kcal per 100. Check the label',
      }),
    );
    (['protein', 'carbs', 'fat'] as const).forEach(macro =>
      problem(
        macro,
        numberProblem(values[macro], {
          max: MAX_MACRO_PER_100,
          maxMessage: 'That is more than 100 g per 100. Check the label',
        }),
      ),
    );
    if (macroGrams(values) > MAX_MACRO_PER_100) {
      problem('protein', 'Protein, carbs and fat add up to more than 100 g');
    }

    problem(
      'servingLabel',
      portionLabelProblem(values.servingLabel, values.servingAmount),
    );
    problem(
      'servingAmount',
      portionAmountProblem(values.servingLabel, values.servingAmount),
    );
    problem(
      'portionLabel',
      portionLabelProblem(values.portionLabel, values.portionAmount),
    );
    problem(
      'portionAmount',
      portionAmountProblem(values.portionLabel, values.portionAmount),
    );
    const sameName =
      values.servingLabel.trim() !== '' &&
      values.servingLabel.trim().toLowerCase() ===
        values.portionLabel.trim().toLowerCase();
    if (sameName) {
      problem('portionLabel', 'Use a different name than the serving size');
    }
  });

export type CreateFoodForm = z.infer<typeof createFoodSchema>;

export const emptyCreateFoodForm: CreateFoodForm = {
  name: '',
  brand: '',
  basis: 'G',
  kcal: '',
  protein: '',
  carbs: '',
  fat: '',
  servingLabel: '',
  servingAmount: '',
  portionLabel: '',
  portionAmount: '',
  share: false,
};

/** Body of POST /api/foods. */
export type CreateFoodRequest = {
  name: string;
  brand: string | null;
  basis: FoodBasis;
  kcalPer100: number;
  proteinPer100: number | null;
  carbsPer100: number | null;
  fatPer100: number | null;
  share: boolean;
  barcode: string | null;
  portions: { label: string; amount: number }[];
};

/** Turns validated form values into the request. A barcode always means a shared (community) food. */
export function toCreateFoodRequest(
  values: CreateFoodForm,
  barcode?: string,
): CreateFoodRequest {
  const portions = [
    { label: values.servingLabel, amount: values.servingAmount },
    { label: values.portionLabel, amount: values.portionAmount },
  ]
    .filter(portion => portion.label.trim() !== '')
    .map(portion => ({
      label: portion.label.trim(),
      amount: parseDecimal(portion.amount) ?? 0,
    }));

  return {
    name: values.name.trim(),
    brand: values.brand.trim() === '' ? null : values.brand.trim(),
    basis: values.basis,
    kcalPer100: parseDecimal(values.kcal) ?? 0,
    proteinPer100: optionalNumber(values.protein),
    carbsPer100: optionalNumber(values.carbs),
    fatPer100: optionalNumber(values.fat),
    share: barcode ? true : values.share,
    barcode: barcode ?? null,
    portions,
  };
}

function optionalNumber(text: string): number | null {
  return text.trim() === '' ? null : parseDecimal(text);
}

function macroGrams(values: CreateFoodForm): number {
  return [values.protein, values.carbs, values.fat].reduce(
    (sum, text) => sum + (optionalNumber(text) ?? 0),
    0,
  );
}

function lengthProblem(text: string, max: number, label: string) {
  return text.trim().length > max
    ? `${label} can be at most ${max} characters`
    : null;
}

function textProblem(
  text: string,
  requiredMessage: string,
  max: number,
  label: string,
) {
  return text.trim() === '' ? requiredMessage : lengthProblem(text, max, label);
}

type NumberRules = { required?: string; max: number; maxMessage: string };

function numberProblem(text: string, rules: NumberRules): string | null {
  if (text.trim() === '') {
    return rules.required ?? null;
  }
  const value = parseDecimal(text);
  if (value === null) {
    return 'Enter a number';
  }
  if (Math.round(value * 100) / 100 !== value) {
    return 'Use at most two decimals';
  }
  return value > rules.max ? rules.maxMessage : null;
}

function portionLabelProblem(label: string, amount: string): string | null {
  if (label.trim() === '') {
    return amount.trim() === '' ? null : 'Enter a name, such as 1 roti';
  }
  return lengthProblem(label, MAX_PORTION_LABEL, 'Name');
}

function portionAmountProblem(label: string, amount: string): string | null {
  if (label.trim() === '' && amount.trim() === '') {
    return null;
  }
  if (amount.trim() === '') {
    return 'Enter the amount';
  }
  const problem = numberProblem(amount, {
    max: MAX_PORTION_AMOUNT,
    maxMessage: 'That is more than 20,000 g or ml',
  });
  return (
    problem ?? (parseDecimal(amount) === 0 ? 'Enter an amount above 0' : null)
  );
}
