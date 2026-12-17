import { formatDayMonthYear } from '../diary/dates';
import { ACTIVITY_LEVELS, OBJECTIVES } from '../onboarding/calorieTarget';
import { DELETE_CONFIRMATION_WORD } from './accountApi';

/** An id the app does not know is shown as it is, so a new server value never renders blank. */
const titleOf = (
  options: readonly { id: string; title: string }[],
  id: string,
) => options.find(option => option.id === id)?.title ?? id;

export const activityLabel = (id: string) => titleOf(ACTIVITY_LEVELS, id);
export const objectiveLabel = (id: string) => titleOf(OBJECTIVES, id);

export function sexLabel(id: string): string {
  if (id === 'female') {
    return 'Female';
  }
  return id === 'male' ? 'Male' : id;
}

export const formatBirthDate = formatDayMonthYear;

/** 170 -> "170 cm", 170.5 -> "170.5 cm". */
export const formatHeight = (heightCm: number) => `${Number(heightCm)} cm`;

/** Exact word, case-sensitive; stray spaces around it are ignored. */
export const isDeleteConfirmed = (typed: string) =>
  typed.trim() === DELETE_CONFIRMATION_WORD;
