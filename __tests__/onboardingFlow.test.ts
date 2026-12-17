import { ApiError, type AuthTokens } from '../src/api/client';
import { describeError, fieldErrorsOf } from '../src/api/describeError';
import {
  MOCK_EXPIRED_CODE,
  MOCK_VALID_CODE,
  createMockPasswordResetApi,
} from '../src/features/auth/passwordResetApi';
import { completeOnboarding } from '../src/features/onboarding/completeOnboarding';
import { createMockProfileApi } from '../src/features/onboarding/profileApi';
import type { ProfileDraft } from '../src/features/onboarding/types';

const tokens: AuthTokens = { accessToken: 'a', refreshToken: 'r' };
const profile: ProfileDraft = {
  sex: 'female',
  dateOfBirth: '1996-01-01',
  heightCm: 165,
  weightKg: 65,
  activityLevel: 'moderate',
  objective: 'lose',
  targetKcal: 1620,
};
const account = { email: 'a@b.com', password: 'Test1234!' };

describe('completeOnboarding', () => {
  it('registers, hands the tokens to the API client, saves the profile, and signs in last', async () => {
    const calls: string[] = [];
    await completeOnboarding(
      {
        register: async () => {
          calls.push('register');
          return tokens;
        },
        authorize: () => {
          calls.push('authorize');
        },
        profileApi: {
          save: async () => {
            calls.push('save');
          },
        },
        signIn: async () => {
          calls.push('signIn');
        },
      },
      {},
      account,
      profile,
    );
    expect(calls).toEqual(['register', 'authorize', 'save', 'signIn']);
  });

  it('passes the tokens from register to authorize and signIn', async () => {
    const signIn = jest.fn().mockResolvedValue(undefined);
    const authorize = jest.fn();
    await completeOnboarding(
      {
        register: async () => tokens,
        profileApi: { save: async () => {} },
        signIn,
        authorize,
      },
      {},
      account,
      profile,
    );
    expect(authorize).toHaveBeenCalledWith(tokens);
    expect(signIn).toHaveBeenCalledWith(tokens);
  });

  it('a taken email stops everything and rethrows the 409', async () => {
    const save = jest.fn();
    const signIn = jest.fn();
    const authorize = jest.fn();
    const conflict = new ApiError(
      409,
      'An account with this email already exists',
    );
    await expect(
      completeOnboarding(
        {
          register: async () => {
            throw conflict;
          },
          profileApi: { save },
          signIn,
          authorize,
        },
        {},
        account,
        profile,
      ),
    ).rejects.toBe(conflict);
    expect(authorize).not.toHaveBeenCalled();
    expect(save).not.toHaveBeenCalled();
    expect(signIn).not.toHaveBeenCalled();
  });

  it('retry after a failed profile save does not register twice', async () => {
    const register = jest.fn().mockResolvedValue(tokens);
    const save = jest
      .fn()
      .mockRejectedValueOnce(new ApiError(0, 'offline'))
      .mockResolvedValue(undefined);
    const signIn = jest.fn().mockResolvedValue(undefined);
    const authorize = jest.fn();
    const session = {};
    const deps = { register, profileApi: { save }, signIn, authorize };

    await expect(
      completeOnboarding(deps, session, account, profile),
    ).rejects.toThrow('offline');
    await completeOnboarding(deps, session, account, profile);

    expect(register).toHaveBeenCalledTimes(1);
    expect(save).toHaveBeenCalledTimes(2);
    expect(authorize).toHaveBeenCalledTimes(2);
    expect(signIn).toHaveBeenCalledTimes(1);
  });
});

describe('mock password reset api', () => {
  const api = createMockPasswordResetApi(0);

  it('accepts the valid code', async () => {
    await expect(
      api.verifyCode('a@b.com', MOCK_VALID_CODE),
    ).resolves.toBeUndefined();
    await expect(
      api.resetPassword('a@b.com', MOCK_VALID_CODE, 'New12345'),
    ).resolves.toBeUndefined();
  });

  it('rejects an expired code with its own message', async () => {
    await expect(api.verifyCode('a@b.com', MOCK_EXPIRED_CODE)).rejects.toThrow(
      /expired/,
    );
  });

  it('rejects any other code as wrong', async () => {
    await expect(api.verifyCode('a@b.com', '111111')).rejects.toThrow(
      /not correct/,
    );
    await expect(
      api.resetPassword('a@b.com', '111111', 'New12345'),
    ).rejects.toBeInstanceOf(ApiError);
  });
});

describe('mock profile api', () => {
  it('keeps what was saved', async () => {
    const api = createMockProfileApi(0);
    expect(api.current()).toBeNull();
    await api.save(profile);
    expect(api.current()).toEqual(profile);
  });
});

describe('describeError', () => {
  it('explains a missing connection', () => {
    expect(describeError(new ApiError(0, 'x'))).toMatch(/No connection/);
  });

  it('uses the server message otherwise', () => {
    expect(describeError(new ApiError(401, 'Invalid email or password'))).toBe(
      'Invalid email or password',
    );
  });

  it('has a fallback for unknown errors', () => {
    expect(describeError(new Error('boom'))).toBe(
      'Something went wrong. Please try again.',
    );
  });

  it('reads field errors from a validation response', () => {
    const error = new ApiError(400, 'Validation failed', {
      errors: { password: 'Too short' },
    });
    expect(fieldErrorsOf(error)).toEqual({ password: 'Too short' });
    expect(fieldErrorsOf(new Error('x'))).toEqual({});
  });
});
