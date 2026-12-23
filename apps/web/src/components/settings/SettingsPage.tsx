"use client";

import { AppShellHeader } from "../layout/AppShellHeader";
import { AccountSection } from "./AccountSection";
import { AppearanceSection } from "./AppearanceSection";
import { ConnectionSettingsSection } from "./ConnectionSettingsSection";
import { DesignLinkSection } from "./DesignLinkSection";
import { McpKeysSection } from "./McpKeysSection";
import { useSettings } from "./SettingsProvider";

export function SettingsPage() {
  const { apiBaseUrl } = useSettings();

  const resolvedApiBase = (
    apiBaseUrl.trim() ||
    process.env.NEXT_PUBLIC_API_URL ||
    process.env.NEXT_PUBLIC_API_LOCAL_URL ||
    ""
  ).replace(/\/$/, "");

  return (
    <main className="so-main">
      <AppShellHeader currentId="settings" />

      <div className="settings-stack">
        <AppearanceSection />
        {process.env.NODE_ENV !== "production" && <DesignLinkSection />}
        <ConnectionSettingsSection />
        <McpKeysSection apiBase={resolvedApiBase} />
        <AccountSection />
      </div>
    </main>
  );
}
