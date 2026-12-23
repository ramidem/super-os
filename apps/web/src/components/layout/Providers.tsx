"use client";

import { AuthGate, QueryProvider, ToastProvider } from "@super-os/ui";
import { SettingsProvider } from "../settings/SettingsProvider";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      <AuthGate>
        <QueryProvider>
          <SettingsProvider>{children}</SettingsProvider>
        </QueryProvider>
      </AuthGate>
    </ToastProvider>
  );
}
