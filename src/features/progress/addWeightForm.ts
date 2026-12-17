import { z } from 'zod';
import { parseDecimal } from '../onboarding/numbers';
import type { NewWeight } from './weightApi';

// Same sanity range as onboarding; the server accepts 20-500.
export const MIN_KG = 30;
export const MAX_KG = 300;
export const MAX_NOTE_LENGTH = 500;

export const addWeightSchema = z.object({
  weight: z
    .string()
    .min(1, 'Enter your weight')
    .refine(
      value => /^\d{1,3}([.,]\d)?$/.test(value.trim()),
      'Use at most one decimal, e.g. 72.5',
    )
    .refine(value => {
      const kg = parseDecimal(value);
      return kg !== null && kg >= MIN_KG && kg <= MAX_KG;
    }, `Enter a weight between ${MIN_KG} and ${MAX_KG} kg`),
  note: z
    .string()
    .max(MAX_NOTE_LENGTH, `Keep the note under ${MAX_NOTE_LENGTH} characters`),
});

export type AddWeightForm = z.infer<typeof addWeightSchema>;

export const emptyAddWeightForm: AddWeightForm = { weight: '', note: '' };

/** The form is validated first, so the weight always parses; a blank note is left out. */
export function toNewWeight(
  values: AddWeightForm,
  measuredOn: string,
): NewWeight {
  const kg = parseDecimal(values.weight) ?? 0;
  const note = values.note.trim();
  return {
    measuredOn,
    weightKg: Math.round(kg * 10) / 10,
    ...(note ? { note } : {}),
  };
}
