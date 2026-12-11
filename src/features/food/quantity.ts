import { parseDecimal } from '../onboarding/numbers';
import { amountOf } from './nutrition';
import type { Portion } from './types';

// Same limits as the backend (CreateDiaryEntryRequest / DefaultDiaryService).
const MAX_QUANTITY = 10000;
const MAX_AMOUNT = 20000;

export type QuantityCheck = { value: number } | { error: string };

/** The typed quantity as a number, or the message to show under the field. */
export function checkQuantity(
  text: string,
  unit: Portion | null,
): QuantityCheck {
  const value = parseDecimal(text);
  if (value === null) {
    return { error: 'Enter a number' };
  }
  if (value <= 0) {
    return { error: 'Enter an amount above 0' };
  }
  if (Math.round(value * 100) / 100 !== value) {
    return { error: 'Use at most two decimals' };
  }
  if (value > MAX_QUANTITY || amountOf(unit, value) > MAX_AMOUNT) {
    return { error: 'That is more than 20,000 g or ml' };
  }
  return { value };
}
