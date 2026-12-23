"use client";

import React, { createContext, useContext, useMemo } from "react";
import type { User } from "firebase/auth";
import { getAuthHeaders } from "../lib/authSession";
import { AuthLoadingScreen, AuthRestrictedScreen, AuthSignInScreen } from "./AuthScreens";
import { useFirebaseSession } from "./useFirebaseSession";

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
  const ownerEmail = process.env.NEXT_PUBLIC_OWNER_EMAIL?.trim().toLowerCase();
  const { authEnabled, loading, user, sessionEmail, error, signIn, signOut } = useFirebaseSession();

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
      content = <AuthRestrictedScreen activeEmail={activeEmail} onSignOut={() => void signOut()} />;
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
