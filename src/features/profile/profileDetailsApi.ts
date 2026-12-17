import { api } from '../../api/client';

/** GET /api/me/profile. weightKg is the latest weigh-in, null once all of them are deleted. */
export type Profile = {
  displayName: string | null;
  sex: string;
  dateOfBirth: string;
  heightCm: number;
  weightKg: number | null;
  activityLevel: string;
  objective: string;
};

export const getProfile = () => api.get<Profile>('/api/me/profile');

/** GET /api/me: the signed-in account. */
export type Me = { id: string; email: string };

export const getMe = () => api.get<Me>('/api/me');
