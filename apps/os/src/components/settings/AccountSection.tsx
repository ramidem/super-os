'use client';

import { useState } from 'react';
import { Button, Card, useAuth } from '@super-os/ui';

export function AccountSection() {
  const { authEnabled, user, sessionEmail, signOut } = useAuth();
  const [signingOut, setSigningOut] = useState(false);

  if (!authEnabled) return null;

  const email = sessionEmail ?? user?.email ?? null;

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await signOut();
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <Card>
      <section
        className="settings-section"
        aria-labelledby="settings-account-heading"
      >
        <h2 id="settings-account-heading" className="settings-heading">
          Account
        </h2>
        <div className="settings-app-row">
          <span className="settings-app-name">
            {email ?? 'Signed in'}
          </span>
          <Button
            type="button"
            variant="danger"
            disabled={signingOut}
            onClick={() => void handleSignOut()}
          >
            {signingOut ? 'Signing out…' : 'Sign out'}
          </Button>
        </div>
      </section>
    </Card>
  );
}
