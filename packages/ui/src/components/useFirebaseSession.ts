"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
  type User,
} from "firebase/auth";
import {
  clearSharedSession,
  createSharedSession,
  fetchSharedSession,
  getFirebaseAuthInstance,
  getFirebaseConfig,
} from "../lib/authSession";
import { logClientEvent } from "../lib/trace";

export function useFirebaseSession() {
  const config = useMemo(() => getFirebaseConfig(), []);
  const authEnabled = Boolean(config);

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
      const msg = err instanceof Error ? err.message : "Sign-in failed.";
      logClientEvent("error", "auth", "Google sign-in failed", { error: msg });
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

  return { authEnabled, loading, user, sessionEmail, error, signIn, signOut };
}
