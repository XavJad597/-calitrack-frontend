/**
 * Onboarding saves the profile before the user is signed in, so the API client must be able to
 * send the new tokens already: this broke the last sign-up step with "Request failed (401)".
 */
import React from 'react';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { api } from '../src/api/client';
import { AuthProvider, useAuth } from '../src/features/auth/AuthContext';

jest.mock('react-native-keychain', () => ({
  setGenericPassword: jest.fn().mockResolvedValue(true),
  getGenericPassword: jest.fn().mockResolvedValue(false),
  resetGenericPassword: jest.fn().mockResolvedValue(true),
}));

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

const tokens = { accessToken: 'access-1', refreshToken: 'refresh-1' };
const fetchMock = jest.fn();
const authorizationOfCall = (call: number) =>
  (
    fetchMock.mock.calls[call]?.[1] as {
      headers: Record<string, string>;
    }
  ).headers.Authorization;

async function mountProvider() {
  const auth = {} as ReturnType<typeof useAuth>;
  function Probe() {
    Object.assign(auth, useAuth());
    return null;
  }
  let renderer!: ReactTestRenderer;
  await act(async () => {
    renderer = create(
      <AuthProvider>
        <Probe />
      </AuthProvider>,
    );
  });
  return { auth, renderer };
}

describe('AuthProvider.authorize', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    fetchMock.mockReset();
    fetchMock.mockResolvedValue({
      ok: true,
      status: 200,
      text: async () => '{}',
    });
    globalThis.fetch = fetchMock as unknown as typeof fetch;
  });
  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it('lets requests carry the tokens without signing the user in', async () => {
    const { auth, renderer } = await mountProvider();
    expect(auth.status).toBe('signedOut');

    await api.get('/api/me/profile');
    expect(authorizationOfCall(0)).toBeUndefined();

    act(() => auth.authorize(tokens));
    await api.get('/api/me/profile');

    expect(authorizationOfCall(1)).toBe('Bearer access-1');
    expect(auth.status).toBe('signedOut');
    await act(async () => renderer.unmount());
  });

  it('signIn keeps working after authorize and flips the status', async () => {
    const { auth, renderer } = await mountProvider();

    act(() => auth.authorize(tokens));
    await act(async () => auth.signIn(tokens));

    expect(auth.status).toBe('signedIn');
    await api.get('/api/me/profile');
    expect(authorizationOfCall(0)).toBe('Bearer access-1');
    await act(async () => renderer.unmount());
  });
});
