import { getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { tracedFetch } from './trace';

declare const process: { env: Record<string, string | undefined> };

const DEFAULT_API_BASE = (
  process.env.NEXT_PUBLIC_API_URL ?? process.env.NEXT_PUBLIC_API_LOCAL_URL ?? ''
).replace(/\/$/, '');

export async function fetchSharedSession(): Promise<{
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

export async function createSharedSession(idToken: string): Promise<void> {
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

export async function clearSharedSession(): Promise<void> {
  try {
    await tracedFetch(
      `${DEFAULT_API_BASE}/auth/session`,
      { method: 'DELETE' },
      'auth',
    );
  } catch {
    return;
  }
}

export function getFirebaseConfig() {
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY?.trim();
  const authDomain = process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN?.trim();
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID?.trim();
  if (!apiKey || !authDomain || !projectId) return null;
  return { apiKey, authDomain, projectId };
}

export function getFirebaseAuthInstance(): Auth | null {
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
