import { api } from '../../api/client';
import { env } from '../../config/env';
import type { ProfileDraft } from './types';

/**
 * Profile + calorie target.
 * Backend contract (to build): PUT /api/me/profile {sex, dateOfBirth, heightCm, weightKg, activityLevel, objective, targetKcal} -> 204
 */
export interface ProfileApi {
  save(profile: ProfileDraft): Promise<void>;
}

export const httpProfileApi: ProfileApi = {
  save: profile => api.put<void>('/api/me/profile', profile),
};

export type MockProfileApi = ProfileApi & { current(): ProfileDraft | null };

/** In-memory stand-in; `current()` lets other mock screens read what was saved. */
export function createMockProfileApi(delayMs = 300): MockProfileApi {
  let saved: ProfileDraft | null = null;
  return {
    save: async profile => {
      await new Promise<void>(resolve => setTimeout(resolve, delayMs));
      saved = profile;
    },
    current: () => saved,
  };
}

const mockProfileApi = createMockProfileApi();

export const profileApi: ProfileApi = env.mock.profile
  ? mockProfileApi
  : httpProfileApi;
