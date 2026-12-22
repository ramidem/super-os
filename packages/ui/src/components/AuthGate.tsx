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
import { LayoutGridIcon } from './Icons';
import { Skeleton } from './Skeleton';
import { logClientEvent, tracedFetch } from '../lib/trace';

function GoogleLogo({ size = 18 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
    >
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.54 5.54 0 0 1-2.4 3.63v3h3.88c2.27-2.09 3.54-5.17 3.54-8.87Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.09A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.29a7.18 7.18 0 0 1 0-4.58V6.62H1.29a12 12 0 0 0 0 10.76l3.99-3.09Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.29 6.62l3.99 3.09c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

declare const process: { env: Record<string, string | undefined> };

export interface AuthContextValue {
  authEnabled: boolean;
  loading: boolean;
  user: User | null;
  sessionEmail: string | null;
  error: string | null;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
}

const DEFAULT_API_BASE = (
  process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api'
).replace(/\/$/, '');

async function fetchSharedSession(): Promise<{
  authenticated: boolean;
  email: string | null;
}> {
  try {
    const res = await tracedFetch(
      `${DEFAULT_API_BASE}/auth/session`,
      { cache: 'no-store' },
      'auth',
    );
    if (!res.ok) return { authenticated: false, email: null };
    return (await res.json()) as {
      authenticated: boolean;
      email: string | null;
    };
  } catch {
    return { authenticated: false, email: null };
  }
}

async function createSharedSession(idToken: string): Promise<void> {
  await tracedFetch(
    `${DEFAULT_API_BASE}/auth/session`,
    {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ idToken }),
    },
    'auth',
  );
}

async function clearSharedSession(): Promise<void> {
  try {
    await tracedFetch(
      `${DEFAULT_API_BASE}/auth/session`,
      { method: 'DELETE' },
      'auth',
    );
  } catch {
    // ignore network error on sign-out
  }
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
      content = (
        <main className="so-auth-screen" aria-busy="true">
          <Card className="so-auth-card">
            <div className="so-auth-logo" aria-hidden="true">
              <LayoutGridIcon size={26} />
            </div>
            <Skeleton width="68%" height="1.35rem" />
            <Skeleton width="84%" height="0.95rem" />
            <Skeleton width="100%" height="2.75rem" />
          </Card>
        </main>
      );
    } else if (!isSignedIn) {
      content = (
        <main className="so-auth-screen">
          <Card className="so-auth-card">
            <div className="so-auth-logo" aria-hidden="true">
              <LayoutGridIcon size={26} />
            </div>
            <div className="so-auth-copy">
              <h1 className="so-auth-title">Sign in to Super OS</h1>
              <p className="so-auth-subtitle">
                Use your owner Google account to continue.
              </p>
            </div>
            {error ? (
              <div style={{ width: '100%', textAlign: 'left' }}>
                <Alert tone="danger" title="Sign-in error">
                  {error}
                </Alert>
              </div>
            ) : null}
            <Button
              variant="soft"
              className="so-auth-google-btn"
              onClick={() => void signIn()}
            >
              <GoogleLogo size={18} />
              Continue with Google
            </Button>
            <p className="so-auth-foot">Protected by Firebase Auth</p>
          </Card>
        </main>
      );
    } else if (ownerEmail && activeEmail !== ownerEmail) {
      content = (
        <main className="so-auth-screen">
          <Card className="so-auth-card">
            <div className="so-auth-logo" aria-hidden="true">
              <LayoutGridIcon size={26} />
            </div>
            <div style={{ width: '100%', textAlign: 'left' }}>
              <Alert tone="danger" title="Access restricted">
                Signed in as {activeEmail ?? 'unknown'}, which is not the owner account.
              </Alert>
            </div>
            <Button
              variant="soft"
              style={{ width: '100%', justifyContent: 'center' }}
              onClick={() => void signOut()}
            >
              Sign out
            </Button>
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
      sessionEmail: null,
      error: null,
      signIn: async () => {},
      signOut: async () => {},
    };
  }
  return ctx;
}
