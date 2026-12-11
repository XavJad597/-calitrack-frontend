import { api } from '../../api/client';

/** Active daily target; macro goals are in grams. */
export type Goal = {
  effectiveFrom: string;
  targetKcal: number;
  suggestedKcal: number;
  minKcal: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
};

export const getGoal = () => api.get<Goal>('/api/me/goal');
