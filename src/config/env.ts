/**
 * Runtime configuration.
 *
 * Dev (debug build):
 *  - Android emulator reaches the PC via 10.0.2.2.
 *  - Phone over USB: run `adb reverse tcp:8080 tcp:8080` and set
 *    DEV_API_URL to 'http://localhost:8080'.
 * Release (demo APK): must be https – release builds block plain http.
 */
const DEV_API_URL = 'http://10.0.2.2:8080';
const PROD_API_URL = 'https://api.calitrack.example'; // TODO: hosted backend URL (by 6 Dec)

export const env = {
  apiBaseUrl: __DEV__ ? DEV_API_URL : PROD_API_URL,
  requestTimeoutMs: 15_000,
  /**
   * true = use the in-app mock because the backend does not have that
   * endpoint yet. Flip to false per feature when the endpoint exists.
   * Mock data lives in memory only (gone after an app restart).
   */
  mock: {
    /** POST /api/auth/forgot-password, /verify-reset-code, /reset-password */
    passwordReset: false as boolean,
    /** PUT /api/me/profile (onboarding data + calorie target) */
    profile: false as boolean,
  },
} as const;
