export const SCANNED_CODE_TYPES = [
  'ean-13',
  'ean-8',
  'upc-a',
  'upc-e',
] as const;

const MIN_DIGITS = 8;
const MAX_DIGITS = 14;

export const cleanBarcode = (text: string) => text.replace(/\D/g, '');

export const isValidBarcode = (code: string) =>
  code.length >= MIN_DIGITS && code.length <= MAX_DIGITS;
