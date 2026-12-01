import * as Keychain from 'react-native-keychain';
import type { AuthTokens } from '../../api/client';

const SERVICE = 'com.calitrack.auth';

export async function saveTokens(tokens: AuthTokens): Promise<void> {
  await Keychain.setGenericPassword('calitrack', JSON.stringify(tokens), {
    service: SERVICE,
  });
}

export async function loadTokens(): Promise<AuthTokens | null> {
  const credentials = await Keychain.getGenericPassword({ service: SERVICE });
  if (!credentials) {
    return null;
  }
  try {
    const parsed = JSON.parse(credentials.password) as Partial<AuthTokens>;
    if (
      typeof parsed.accessToken === 'string' &&
      typeof parsed.refreshToken === 'string'
    ) {
      return {
        accessToken: parsed.accessToken,
        refreshToken: parsed.refreshToken,
      };
    }
  } catch {
    // Corrupt entry – treat as signed out.
  }
  return null;
}

export async function clearTokens(): Promise<void> {
  await Keychain.resetGenericPassword({ service: SERVICE });
}
