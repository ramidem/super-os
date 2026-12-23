import React from 'react';
import { Alert } from './Alert';
import { Button } from './Button';
import { Card } from './Card';
import { LayoutGridIcon } from './Icons';
import { Skeleton } from './Skeleton';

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

export function AuthLoadingScreen() {
  return (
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
}

export function AuthSignInScreen({
  error,
  onSignIn,
}: {
  error: string | null;
  onSignIn: () => void;
}) {
  return (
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
          onClick={onSignIn}
        >
          <GoogleLogo size={18} />
          Continue with Google
        </Button>
        <p className="so-auth-foot">Protected by Firebase Auth</p>
      </Card>
    </main>
  );
}

export function AuthRestrictedScreen({
  activeEmail,
  onSignOut,
}: {
  activeEmail: string | null;
  onSignOut: () => void;
}) {
  return (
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
          onClick={onSignOut}
        >
          Sign out
        </Button>
      </Card>
    </main>
  );
}
