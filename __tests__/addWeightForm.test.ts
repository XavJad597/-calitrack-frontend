import {
  addWeightSchema,
  MAX_NOTE_LENGTH,
  toNewWeight,
} from '../src/features/progress/addWeightForm';

const messageFor = (weight: string, note = '') => {
  const result = addWeightSchema.safeParse({ weight, note });
  return result.success ? null : result.error.issues[0]?.message;
};

describe('addWeightSchema', () => {
  it.each(['72', '72.5', '72,5', '30', '300', '100.0'])('accepts %s', value => {
    expect(messageFor(value)).toBeNull();
  });

  it('asks for a weight', () => {
    expect(messageFor('')).toBe('Enter your weight');
  });

  it('allows at most one decimal and only digits', () => {
    expect(messageFor('72.55')).toBe('Use at most one decimal, e.g. 72.5');
    expect(messageFor('abc')).toBe('Use at most one decimal, e.g. 72.5');
  });

  it('keeps the weight between 30 and 300 kg', () => {
    expect(messageFor('29.9')).toBe('Enter a weight between 30 and 300 kg');
    expect(messageFor('300.1')).toBe('Enter a weight between 30 and 300 kg');
  });

  it('limits the note length', () => {
    expect(messageFor('72', 'x'.repeat(MAX_NOTE_LENGTH))).toBeNull();
    expect(messageFor('72', 'x'.repeat(MAX_NOTE_LENGTH + 1))).toBe(
      'Keep the note under 500 characters',
    );
  });
});

describe('toNewWeight', () => {
  it('parses a comma decimal, trims the note and keeps the chosen day', () => {
    expect(
      toNewWeight({ weight: '72,5', note: '  after run ' }, '2026-12-17'),
    ).toStrictEqual({
      measuredOn: '2026-12-17',
      weightKg: 72.5,
      note: 'after run',
    });
  });

  it('leaves a blank note out of the request', () => {
    expect(
      toNewWeight({ weight: '72', note: '   ' }, '2026-12-17'),
    ).toStrictEqual({ measuredOn: '2026-12-17', weightKg: 72 });
  });
});
