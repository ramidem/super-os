'use client';

import { ToastProvider } from '@super-os/ui';
import { SettingsProvider } from '../settings/SettingsProvider';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      <SettingsProvider>{children}</SettingsProvider>
    </ToastProvider>
  );
}
