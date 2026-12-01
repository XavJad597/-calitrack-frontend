import { api, type AuthTokens } from '../../api/client';

// Endpoint contract – the Spring Boot AuthController will implement these.
export type LoginRequest = { email: string; password: string };

export const login = (body: LoginRequest) =>
  api.post<AuthTokens>('/api/auth/login', body, { auth: false });

export const register = (body: LoginRequest) =>
  api.post<AuthTokens>('/api/auth/register', body, { auth: false });
