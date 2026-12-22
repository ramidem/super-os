'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
  type Auth,
  type User,
} from 'firebase/auth';
import { Alert } from './Alert';
import { Button } from './Button';
import { Card } from './Card';

declare const process: { env: Record<string, string | undefined> };

export interface AuthContextValue {
  authEnabled: boolean;
  loading: boolean;
  user: User | null;
  error: string | null;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function getFirebaseConfig() {
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY?.trim();
  const authDomain = process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN?.trim();
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID?.trim();
  if (!apiKey || !authDomain || !projectId) return null;
  return { apiKey, authDomain, projectId };
}

function getFirebaseAuthInstance(): Auth | null {
  if (typeof window === 'undefined') return null;
  const config = getFirebaseConfig();
  if (!config) return null;
  const app: FirebaseApp = getApps()[0] ?? initializeApp(config);
  return getAuth(app);
}

export async function getAuthHeaders(): Promise<Record<string, string>> {
  const auth = getFirebaseAuthInstance();
  const user = auth?.currentUser;
  if (!user) return {};
  const token = await user.getIdToken();
  return { Authorization: `Bearer ${token}` };
}

export function AuthGate({ children }: { children: React.ReactNode }) {
  const config = useMemo(() => getFirebaseConfig(), []);
  const authEnabled = Boolean(config);
  const ownerEmail = process.env.NEXT_PUBLIC_OWNER_EMAIL?.trim().toLowerCase();

  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(authEnabled);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authEnabled) return;
    const auth = getFirebaseAuthInstance();
    if (!auth) return;
    return onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setLoading(false);
    });
  }, [authEnabled]);

  const signIn = useCallback(async () => {
    const auth = getFirebaseAuthInstance();
    if (!auth) return;
    setError(null);
    try {
      await signInWithPopup(auth, new GoogleAuthProvider());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed.');
    }
  }, []);

  const signOut = useCallback(async () => {
    const auth = getFirebaseAuthInstance();
    if (!auth) return;
    await firebaseSignOut(auth);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ authEnabled, loading, user, error, signIn, signOut }),
    [authEnabled, loading, user, error, signIn, signOut],
  );

  let content: React.ReactNode = children;

  if (authEnabled) {
    if (loading) {
      content = (
        <main className="so-main">
          <Card>
            <p className="so-muted">Checking session...</p>
          </Card>
        </main>
      );
    } else if (!user) {
      content = (
        <main className="so-main">
          <Card>
            <div style={{ display: 'grid', gap: '12px', justifyItems: 'start' }}>
              <h1 style={{ margin: 0, fontSize: '1.1rem' }}>Sign in to Super OS</h1>
              <p className="so-muted" style={{ margin: 0 }}>
                Use your owner Google account to continue.
              </p>
              {error ? <Alert tone="danger" title="Sign-in error">{error}</Alert> : null}
              <Button variant="accent" onClick={() => void signIn()}>
                Sign in with Google
              </Button>
            </div>
          </Card>
        </main>
      );
    } else if (ownerEmail && user.email?.toLowerCase() !== ownerEmail) {
      content = (
        <main className="so-main">
          <Card>
            <div style={{ display: 'grid', gap: '12px', justifyItems: 'start' }}>
              <Alert tone="danger" title="Access restricted">
                Signed in as {user.email ?? 'unknown'}, which is not the owner account.
              </Alert>
              <Button variant="soft" onClick={() => void signOut()}>
                Sign out
              </Button>
            </div>
          </Card>
        </main>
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
      error: null,
      signIn: async () => {},
      signOut: async () => {},
    };
  }
  return ctx;
}
