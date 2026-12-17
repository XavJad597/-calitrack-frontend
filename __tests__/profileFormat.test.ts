import { formatDayMonthYear } from '../src/features/diary/dates';
import {
  activityLabel,
  formatBirthDate,
  formatHeight,
  isDeleteConfirmed,
  objectiveLabel,
  sexLabel,
} from '../src/features/profile/profileFormat';

describe('profile labels', () => {
  it('reuses the onboarding wording', () => {
    expect(activityLabel('light')).toBe('Lightly active');
    expect(activityLabel('extra')).toBe('Extra active');
    expect(objectiveLabel('lose')).toBe('Lose weight');
    expect(objectiveLabel('maintain')).toBe('Maintain weight');
    expect(sexLabel('female')).toBe('Female');
    expect(sexLabel('male')).toBe('Male');
  });

  it('shows an unknown id as it is instead of nothing', () => {
    expect(activityLabel('hyper')).toBe('hyper');
    expect(objectiveLabel('bulk')).toBe('bulk');
    expect(sexLabel('other')).toBe('other');
  });
});

describe('profile values', () => {
  it('writes a birth date with day, month and year', () => {
    expect(formatBirthDate('1995-06-15')).toBe('15 Jun 1995');
    expect(formatDayMonthYear('2026-01-05')).toBe('5 Jan 2026');
  });

  it('writes the height without trailing zeros', () => {
    expect(formatHeight(170)).toBe('170 cm');
    expect(formatHeight(170.5)).toBe('170.5 cm');
    expect(formatHeight(170.0)).toBe('170 cm');
  });
});

describe('isDeleteConfirmed', () => {
  it('accepts exactly the word, ignoring spaces around it', () => {
    expect(isDeleteConfirmed('DELETE')).toBe(true);
    expect(isDeleteConfirmed('  DELETE ')).toBe(true);
  });

  it.each(['', 'delete', 'Delete', 'DELET', 'DELETE ME', 'DEL ETE'])(
    'refuses "%s"',
    typed => {
      expect(isDeleteConfirmed(typed)).toBe(false);
    },
  );
});
