/**
 * Unit tests for the API client's JWT + refresh behaviour.
 * (The template's App render test was replaced: rendering the full app in
 * Jest needs native-module mocks, which we add once real screens exist.)
 */
import {
  ApiError,
  api,
  configureAuth,
  type AuthTokens,
} from '../src/api/client';

const jsonResponse = (status: number, body: unknown) =>
  ({
    ok: status >= 200 && status < 300,
    status,
    text: async () => JSON.stringify(body),
  } as Response);

describe('api client', () => {
  let tokens: AuthTokens | null;
  const onUnauthorized = jest.fn();
  const fetchMock = jest.fn();

  beforeEach(() => {
    tokens = { accessToken: 'old-access', refreshToken: 'refresh-1' };
    onUnauthorized.mockReset();
    fetchMock.mockReset();
    globalThis.fetch = fetchMock as unknown as typeof fetch;
    configureAuth({
      getTokens: () => tokens,
      onTokensRefreshed: t => {
        tokens = t;
      },
      onUnauthorized,
    });
  });

  it('sends the access token as a Bearer header', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(200, { ok: true }));

    await api.get('/api/me');

    const [, init] = fetchMock.mock.calls[0];
    expect(init.headers.Authorization).toBe('Bearer old-access');
  });

  it('refreshes once on 401 and retries with the new token', async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse(401, { message: 'expired' }))
      .mockResolvedValueOnce(
        jsonResponse(200, {
          accessToken: 'new-access',
          refreshToken: 'refresh-2',
        }),
      )
      .mockResolvedValueOnce(jsonResponse(200, { id: 1 }));

    const result = await api.get<{ id: number }>('/api/me');

    expect(result).toEqual({ id: 1 });
    expect(fetchMock.mock.calls[1][0]).toContain('/api/auth/refresh');
    expect(fetchMock.mock.calls[2][1].headers.Authorization).toBe(
      'Bearer new-access',
    );
    expect(onUnauthorized).not.toHaveBeenCalled();
  });

  it('signs out when the refresh fails', async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse(401, {}))
      .mockResolvedValueOnce(jsonResponse(401, {}));

    await expect(api.get('/api/me')).rejects.toBeInstanceOf(ApiError);
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
  });

  it('does not attach a token when auth is false', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(200, { status: 'UP' }));

    await api.get('/actuator/health', { auth: false });

    expect(fetchMock.mock.calls[0][1].headers.Authorization).toBeUndefined();
  });

  it('maps network failures to ApiError status 0', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('Network request failed'));

    await expect(api.get('/api/me')).rejects.toMatchObject({ status: 0 });
  });
});
