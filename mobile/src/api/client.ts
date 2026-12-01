import { env } from '../config/env';

/** Tokens returned by the backend on login / register / refresh. */
export type AuthTokens = {
  accessToken: string;
  refreshToken: string;
};

/** Error thrown for any failed request. status 0 = network/timeout. */
export class ApiError extends Error {
  readonly status: number;
  readonly body?: unknown;

  constructor(status: number, message: string, body?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.body = body;
  }
}

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export type RequestOptions = {
  method?: HttpMethod;
  body?: unknown;
  /** Attach the JWT (default true). Set false for login/register/health. */
  auth?: boolean;
  signal?: AbortSignal;
};

/**
 * The auth layer (AuthProvider) plugs in here, so the API client never
 * imports React code and stays easy to test.
 */
export type AuthHooks = {
  getTokens: () => AuthTokens | null;
  onTokensRefreshed: (tokens: AuthTokens) => Promise<void> | void;
  onUnauthorized: () => Promise<void> | void;
};

let authHooks: AuthHooks | null = null;

export function configureAuth(hooks: AuthHooks | null): void {
  authHooks = hooks;
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

function messageFrom(data: unknown): string | undefined {
  if (data && typeof data === 'object' && 'message' in data) {
    const message = (data as { message: unknown }).message;
    return typeof message === 'string' ? message : undefined;
  }
  return undefined;
}

async function send<T>(
  path: string,
  options: RequestOptions,
  accessToken?: string,
): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), env.requestTimeoutMs);
  options.signal?.addEventListener('abort', () => controller.abort());

  const headers: Record<string, string> = { Accept: 'application/json' };
  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  let response: Response;
  try {
    response = await fetch(`${env.apiBaseUrl}${path}`, {
      method: options.method ?? 'GET',
      headers,
      body:
        options.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: controller.signal,
    });
  } catch (cause) {
    throw new ApiError(0, 'No connection to the server', cause);
  } finally {
    clearTimeout(timer);
  }

  const text = await response.text();
  const data = text ? parseJson(text) : undefined;

  if (!response.ok) {
    throw new ApiError(
      response.status,
      messageFrom(data) ?? `Request failed (${response.status})`,
      data,
    );
  }
  return data as T;
}

// One refresh at a time, even if several requests get a 401 together.
let refreshInFlight: Promise<AuthTokens | null> | null = null;

async function refreshTokens(): Promise<AuthTokens | null> {
  const current = authHooks?.getTokens();
  if (!current) {
    return null;
  }
  try {
    const tokens = await send<AuthTokens>('/api/auth/refresh', {
      method: 'POST',
      body: { refreshToken: current.refreshToken },
    });
    await authHooks?.onTokensRefreshed(tokens);
    return tokens;
  } catch {
    return null;
  }
}

/**
 * Sends a JSON request to the CaliTrack API.
 * On a 401 it refreshes the tokens once and retries; if that fails the
 * user is signed out via AuthHooks.onUnauthorized.
 */
export async function request<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const useAuth = options.auth ?? true;
  const token = useAuth ? authHooks?.getTokens()?.accessToken : undefined;

  try {
    return await send<T>(path, options, token);
  } catch (error) {
    const isExpired =
      useAuth && token && error instanceof ApiError && error.status === 401;
    if (!isExpired) {
      throw error;
    }

    if (!refreshInFlight) {
      refreshInFlight = refreshTokens().finally(() => {
        refreshInFlight = null;
      });
    }
    const refreshed = await refreshInFlight;
    if (!refreshed) {
      await authHooks?.onUnauthorized();
      throw error;
    }
    return send<T>(path, options, refreshed.accessToken);
  }
}

type Opts = Omit<RequestOptions, 'method' | 'body'>;

export const api = {
  get: <T>(path: string, opts?: Opts) =>
    request<T>(path, { ...opts, method: 'GET' }),
  post: <T>(path: string, body?: unknown, opts?: Opts) =>
    request<T>(path, { ...opts, method: 'POST', body }),
  put: <T>(path: string, body?: unknown, opts?: Opts) =>
    request<T>(path, { ...opts, method: 'PUT', body }),
  patch: <T>(path: string, body?: unknown, opts?: Opts) =>
    request<T>(path, { ...opts, method: 'PATCH', body }),
  delete: <T>(path: string, opts?: Opts) =>
    request<T>(path, { ...opts, method: 'DELETE' }),
};
