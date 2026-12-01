import { z } from 'zod';

/** Length in UTF-8 bytes (the backend limit is 72 bytes because of BCrypt). */
export function utf8Length(value: string): number {
  let bytes = 0;
  for (const char of value) {
    const code = char.codePointAt(0) ?? 0;
    bytes += code < 0x80 ? 1 : code < 0x800 ? 2 : code < 0x10000 ? 3 : 4;
  }
  return bytes;
}

const hasLetter = (value: string) =>
  /[A-Za-z]/.test(value) ||
  Array.from(value).some(char => char.toLowerCase() !== char.toUpperCase());

export type PasswordRule = {
  id: string;
  label: string;
  test: (password: string) => boolean;
};

/** Same rules as the backend RegisterRequest: 8-72, a letter and a digit. */
export const PASSWORD_RULES: readonly PasswordRule[] = [
  {
    id: 'length',
    label: '8 to 72 characters',
    test: p => p.length >= 8 && utf8Length(p) <= 72,
  },
  { id: 'letter', label: 'At least one letter', test: hasLetter },
  { id: 'digit', label: 'At least one number', test: p => /\d/.test(p) },
];

export const passwordMeetsRules = (password: string): boolean =>
  PASSWORD_RULES.every(rule => rule.test(password));

export const emailSchema = z
  .string()
  .trim()
  .min(1, 'Enter your email')
  .pipe(z.email('Enter a valid email address'));

export const newPasswordSchema = z
  .string()
  .min(1, 'Enter a password')
  .refine(passwordMeetsRules, 'Password does not meet all the rules');
