import { api } from '../../api/client';

/** One weigh-in. `measuredOn` is the user's own day ("YYYY-MM-DD"). */
export type WeightEntry = {
  id: number;
  measuredOn: string;
  weightKg: number;
  note: string | null;
};

export type NewWeight = {
  measuredOn: string;
  weightKg: number;
  note?: string;
};

/** Newest first. */
export const getWeights = (signal?: AbortSignal) =>
  api.get<WeightEntry[]>('/api/me/weights', { signal });

export const addWeight = (weight: NewWeight) =>
  api.post<WeightEntry>('/api/me/weights', weight);

export const deleteWeight = (id: number) =>
  api.delete<void>(`/api/me/weights/${id}`);
