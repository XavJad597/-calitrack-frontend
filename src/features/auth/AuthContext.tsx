import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { configureAuth, type AuthTokens } from '../../api/client';
import { queryClient } from '../../api/queryClient';
import { clearTokens, loadTokens, saveTokens } from './tokenStorage';

export type AuthStatus = 'loading' | 'signedOut' | 'signedIn';

type AuthContextValue = {
  status: AuthStatus;
  signIn: (tokens: AuthTokens) => Promise<void>;
  signOut: () => Promise<void>;
  /** Lets API calls carry these tokens without signing in yet (used while onboarding finishes). */
  authorize: (tokens: AuthTokens) => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>('loading');
  const tokensRef = useRef<AuthTokens | null>(null);

  const signOut = useCallback(async () => {
    tokensRef.current = null;
    await clearTokens().catch(() => undefined);
    queryClient.clear();
    setStatus('signedOut');
  }, []);

  const signIn = useCallback(async (tokens: AuthTokens) => {
    tokensRef.current = tokens;
    await saveTokens(tokens);
    setStatus('signedIn');
  }, []);

  const authorize = useCallback((tokens: AuthTokens) => {
    tokensRef.current = tokens;
  }, []);

  // Connect the API client to this provider.
  useEffect(() => {
    configureAuth({
      getTokens: () => tokensRef.current,
      onTokensRefreshed: async tokens => {
        tokensRef.current = tokens;
        await saveTokens(tokens);
      },
      onUnauthorized: signOut,
    });
    return () => configureAuth(null);
  }, [signOut]);

  // Restore the session from the keychain on app start.
  useEffect(() => {
    let cancelled = false;
    loadTokens()
      .then(tokens => {
        if (!cancelled) {
          tokensRef.current = tokens;
          setStatus(tokens ? 'signedIn' : 'signedOut');
        }
      })
      .catch(() => {
        if (!cancelled) {
          setStatus('signedOut');
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const value = useMemo(
    () => ({ status, signIn, signOut, authorize }),
    [status, signIn, signOut, authorize],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside <AuthProvider>');
  }
  return context;
}
