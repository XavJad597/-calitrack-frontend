import {
  ageOn,
  parseDateOfBirth,
} from '../src/features/onboarding/dateOfBirth';

const today = new Date(2026, 11, 1); // 1 Dec 2026 (local time)

describe('parseDateOfBirth', () => {
  it('accepts a normal date and pads to ISO', () => {
    expect(parseDateOfBirth('5', '3', '1990', today)).toEqual({
      ok: true,
      iso: '1990-03-05',
    });
  });

  it('accepts 29 February in a leap year only', () => {
    expect(parseDateOfBirth('29', '2', '2000', today).ok).toBe(true);
    expect(parseDateOfBirth('29', '2', '2001', today).ok).toBe(false);
  });

  it('rejects dates that do not exist', () => {
    expect(parseDateOfBirth('31', '4', '1990', today)).toEqual({
      ok: false,
      error: 'That date does not exist',
    });
    expect(parseDateOfBirth('0', '1', '1990', today).ok).toBe(false);
    expect(parseDateOfBirth('1', '13', '1990', today).ok).toBe(false);
  });

  it('rejects incomplete or non-numeric input', () => {
    expect(parseDateOfBirth('', '1', '1990', today).ok).toBe(false);
    expect(parseDateOfBirth('1', '1', '90', today).ok).toBe(false);
    expect(parseDateOfBirth('a', '1', '1990', today).ok).toBe(false);
  });

  it('rejects years before 1900 and dates in the future', () => {
    expect(parseDateOfBirth('1', '1', '1899', today).ok).toBe(false);
    expect(parseDateOfBirth('2', '12', '2026', today).ok).toBe(false);
    expect(parseDateOfBirth('1', '12', '2026', today).ok).toBe(true); // today
  });
});

describe('ageOn', () => {
  it('counts whole years', () => {
    expect(ageOn('2000-05-15', today)).toBe(26);
  });

  it('has not had the birthday yet this year', () => {
    expect(ageOn('2000-12-15', today)).toBe(25);
  });

  it('turns 18 exactly on the birthday, not the day before', () => {
    expect(ageOn('2008-12-01', today)).toBe(18);
    expect(ageOn('2008-12-02', today)).toBe(17);
  });
});
