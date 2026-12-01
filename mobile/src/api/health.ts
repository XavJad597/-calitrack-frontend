import { api } from './client';

export type HealthResponse = { status: 'UP' | 'DOWN' | string };

/** Spring Boot actuator – used to verify the app ↔ backend connection. */
export const getHealth = () =>
  api.get<HealthResponse>('/actuator/health', { auth: false });
