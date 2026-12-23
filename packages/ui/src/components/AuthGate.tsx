'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
  type User,
} from 'firebase/auth';
import {
  clearSharedSession,
  createSharedSession,
  fetchSharedSession,
  getAuthHeaders,
  getFirebaseAuthInstance,
  getFirebaseConfig,
} from '../lib/authSession';
import { logClientEvent } from '../lib/trace';
import {
  AuthLoadingScreen,
  AuthRestrictedScreen,
  AuthSignInScreen,
} from './AuthScreens';

declare const process: { env: Record<string, string | undefined> };

export { getAuthHeaders };

export interface AuthContextValue {
  authEnabled: boolean;
  loading: boolean;
  user: User | null;
  sessionEmail: string | null;
  error: string | null;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthGate({ children }: { children: React.ReactNode }) {
  const config = useMemo(() => getFirebaseConfig(), []);
  const authEnabled = Boolean(config);
  const ownerEmail = process.env.NEXT_PUBLIC_OWNER_EMAIL?.trim().toLowerCase();

  const [user, setUser] = useState<User | null>(null);
  const [sessionEmail, setSessionEmail] = useState<string | null>(null);
  const [sessionChecked, setSessionChecked] = useState(!authEnabled);
  const [authReady, setAuthReady] = useState(!authEnabled);
  const [error, setError] = useState<string | null>(null);

  const loading = authEnabled && (!sessionChecked || !authReady);

  useEffect(() => {
    if (!authEnabled) return;
    let active = true;
    void fetchSharedSession().then((session) => {
      if (!active) return;
      setSessionEmail(session.authenticated ? session.email : null);
      setSessionChecked(true);
    });
    return () => {
      active = false;
    };
  }, [authEnabled]);

  useEffect(() => {
    if (!authEnabled) return;
    const auth = getFirebaseAuthInstance();
    if (!auth) return;
    return onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (nextUser) {
        void nextUser
          .getIdToken()
          .then((token) => createSharedSession(token))
          .then(() => setSessionEmail(nextUser.email?.toLowerCase() ?? null))
          .catch(() => {});
      }
    });
  }, [authEnabled]);

  const signIn = useCallback(async () => {
    const auth = getFirebaseAuthInstance();
    if (!auth) return;
    setError(null);
    try {
      const cred = await signInWithPopup(auth, new GoogleAuthProvider());
      const token = await cred.user.getIdToken();
      await createSharedSession(token);
      setSessionEmail(cred.user.email?.toLowerCase() ?? null);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sign-in failed.';
      logClientEvent('error', 'auth', 'Google sign-in failed', { error: msg });
      setError(msg);
    }
  }, []);

  const signOut = useCallback(async () => {
    await clearSharedSession();
    setSessionEmail(null);
    const auth = getFirebaseAuthInstance();
    if (!auth) return;
    await firebaseSignOut(auth);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      authEnabled,
      loading,
      user,
      sessionEmail,
      error,
      signIn,
      signOut,
    }),
    [authEnabled, loading, user, sessionEmail, error, signIn, signOut],
  );

  const activeEmail = user?.email?.toLowerCase() ?? sessionEmail;
  const isSignedIn = Boolean(user || sessionEmail);

  let content: React.ReactNode = children;

  if (authEnabled) {
    if (loading) {
      content = <AuthLoadingScreen />;
    } else if (!isSignedIn) {
      content = <AuthSignInScreen error={error} onSignIn={() => void signIn()} />;
    } else if (ownerEmail && activeEmail !== ownerEmail) {
      content = (
        <AuthRestrictedScreen
          activeEmail={activeEmail}
          onSignOut={() => void signOut()}
        />
      );
    }
  }

  return <AuthContext.Provider value={value}>{content}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    return {
      authEnabled: false,
      loading: false,
      user: null,
      sessionEmail: null,
      error: null,
      signIn: async () => {},
      signOut: async () => {},
    };
  }
  return ctx;
}
