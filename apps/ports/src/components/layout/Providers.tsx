'use client';

import { AuthGate, ToastProvider } from '@super-os/ui';
import { SettingsProvider } from '../settings/SettingsProvider';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      <AuthGate>
        <SettingsProvider>{children}</SettingsProvider>
      </AuthGate>
    </ToastProvider>
  );
}
