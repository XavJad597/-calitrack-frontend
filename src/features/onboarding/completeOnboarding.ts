import type { AuthTokens } from '../../api/client';
import type { ProfileApi } from './profileApi';
import type { ProfileDraft } from './types';

export type OnboardingDeps = {
  register: (body: { email: string; password: string }) => Promise<AuthTokens>;
  profileApi: ProfileApi;
  signIn: (tokens: AuthTokens) => Promise<void>;
  /** Makes API calls carry the new tokens before the app is signed in. */
  authorize: (tokens: AuthTokens) => void;
};

/** Remembers the account once it exists, so a retry never registers twice. */
export type OnboardingSession = { tokens?: AuthTokens };

/**
 * Last step of S03: create the account, save the profile, then sign in.
 * Signing in comes last because it switches the app to the signed-in screens, so the tokens are
 * handed to the API client first (`authorize`): the profile call needs them.
 * Throws the original error (e.g. 409 email taken) so the screen can show it.
 */
export async function completeOnboarding(
  deps: OnboardingDeps,
  session: OnboardingSession,
  account: { email: string; password: string },
  profile: ProfileDraft,
): Promise<void> {
  if (!session.tokens) {
    session.tokens = await deps.register(account);
  }
  deps.authorize(session.tokens);
  await deps.profileApi.save(profile);
  await deps.signIn(session.tokens);
}
