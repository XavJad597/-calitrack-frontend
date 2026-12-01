import {
  PASSWORD_RULES,
  emailSchema,
  newPasswordSchema,
  passwordMeetsRules,
  utf8Length,
} from '../src/features/auth/validation';
import { sanitizeCode } from '../src/features/auth/sanitizeCode';

describe('password rules (match the backend)', () => {
  it('accepts letters + digits, 8 or more', () => {
    expect(passwordMeetsRules('Test1234')).toBe(true);
    expect(passwordMeetsRules('abc12345')).toBe(true);
  });

  it('rejects too short, no digit, no letter', () => {
    expect(passwordMeetsRules('a1')).toBe(false);
    expect(passwordMeetsRules('abcdefgh')).toBe(false);
    expect(passwordMeetsRules('12345678')).toBe(false);
  });

  it('72 bytes is the maximum, not 72 characters', () => {
    expect(passwordMeetsRules('a'.repeat(71) + '1')).toBe(true);
    expect(passwordMeetsRules('a'.repeat(72) + '1')).toBe(false);
    expect(passwordMeetsRules('é'.repeat(40) + '1')).toBe(false); // 81 bytes
  });

  it('counts UTF-8 bytes', () => {
    expect(utf8Length('a')).toBe(1);
    expect(utf8Length('é')).toBe(2);
    expect(utf8Length('€')).toBe(3);
    expect(utf8Length('\u{1F600}')).toBe(4);
  });

  it('exposes one entry per rule for the checklist', () => {
    expect(PASSWORD_RULES.map(r => r.id)).toEqual([
      'length',
      'letter',
      'digit',
    ]);
  });

  it('schema reports a single clear message', () => {
    expect(newPasswordSchema.safeParse('').success).toBe(false);
    expect(newPasswordSchema.safeParse('Test1234').success).toBe(true);
    const bad = newPasswordSchema.safeParse('short');
    expect(bad.success).toBe(false);
  });
});

describe('email schema', () => {
  it('trims and accepts a valid email', () => {
    const result = emailSchema.safeParse('  xavier@test.com ');
    expect(result.success && result.data).toBe('xavier@test.com');
  });

  it('rejects empty and malformed emails with a message', () => {
    const empty = emailSchema.safeParse('  ');
    expect(!empty.success && empty.error.issues[0]?.message).toBe(
      'Enter your email',
    );
    const bad = emailSchema.safeParse('not-an-email');
    expect(!bad.success && bad.error.issues[0]?.message).toBe(
      'Enter a valid email address',
    );
  });
});

describe('sanitizeCode', () => {
  it('keeps digits only and cuts to 6', () => {
    expect(sanitizeCode('123 456')).toBe('123456');
    expect(sanitizeCode('12a3-4')).toBe('1234');
    expect(sanitizeCode('12345678')).toBe('123456');
    expect(sanitizeCode('abc')).toBe('');
  });
});
