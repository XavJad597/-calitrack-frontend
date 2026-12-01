import { ApiError, api } from '../../api/client';
import { env } from '../../config/env';

/**
 * Forgot-password flow (S02, F10).
 *
 * Backend contract (to build; the app already uses it):
 *   POST /api/auth/forgot-password   {email}                    -> 204 (always, never reveals if the email exists)
 *   POST /api/auth/verify-reset-code {email, code}               -> 204, or 400 "That code is not correct." / "This code has expired..."
 *   POST /api/auth/reset-password    {email, code, newPassword}  -> 204, or 400 (same messages / password rules)
 */
export interface PasswordResetApi {
  requestCode(email: string): Promise<void>;
  verifyCode(email: string, code: string): Promise<void>;
  resetPassword(
    email: string,
    code: string,
    newPassword: string,
  ): Promise<void>;
}

export const httpPasswordResetApi: PasswordResetApi = {
  requestCode: email =>
    api.post<void>('/api/auth/forgot-password', { email }, { auth: false }),
  verifyCode: (email, code) =>
    api.post<void>(
      '/api/auth/verify-reset-code',
      { email, code },
      { auth: false },
    ),
  resetPassword: (email, code, newPassword) =>
    api.post<void>(
      '/api/auth/reset-password',
      { email, code, newPassword },
      { auth: false },
    ),
};

export const MOCK_VALID_CODE = '123456';
export const MOCK_EXPIRED_CODE = '000000';

/** In-memory stand-in: any email works; 123456 is valid, 000000 is expired. */
export function createMockPasswordResetApi(delayMs = 400): PasswordResetApi {
  const wait = () => new Promise<void>(resolve => setTimeout(resolve, delayMs));
  const check = (code: string) => {
    if (code === MOCK_EXPIRED_CODE) {
      throw new ApiError(
        400,
        'This code has expired. Request a new one to continue.',
      );
    }
    if (code !== MOCK_VALID_CODE) {
      throw new ApiError(400, 'That code is not correct. Try again.');
    }
  };
  return {
    requestCode: async () => {
      await wait();
    },
    verifyCode: async (_email, code) => {
      await wait();
      check(code);
    },
    resetPassword: async (_email, code) => {
      await wait();
      check(code);
    },
  };
}

export const passwordResetApi: PasswordResetApi = env.mock.passwordReset
  ? createMockPasswordResetApi()
  : httpPasswordResetApi;
