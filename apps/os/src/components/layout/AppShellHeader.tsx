'use client';

import Link from 'next/link';
import { AppHeader, createSuperOsHeaderItems } from '@super-os/ui';
import type { AppId } from '../settings/SettingsProvider';
import { ThemeToggle } from './ThemeToggle';

export type HeaderPageId = AppId | 'settings';

export const SUPER_OS_DROPDOWN_APPS = createSuperOsHeaderItems({
  currentApp: 'os',
  portsUrl: process.env.NEXT_PUBLIC_PORTS_URL ?? 'http://localhost:3001',
  tasksUrl: process.env.NEXT_PUBLIC_TASKS_URL ?? 'http://localhost:3002',
});

export function AppShellHeader({
  currentId,
  statusPill,
  trailing,
}: {
  currentId: HeaderPageId;
  statusPill?: React.ReactNode;
  trailing?: React.ReactNode;
}) {
  return (
    <AppHeader
      currentId={currentId}
      items={SUPER_OS_DROPDOWN_APPS}
      statusPill={statusPill}
      trailing={trailing}
      themeToggle={<ThemeToggle />}
      renderLink={(item, props) =>
        item.href.startsWith('http') ? (
          <a href={item.href} role="menuitem" {...props} />
        ) : (
          <Link href={item.href} role="menuitem" {...props} />
        )
      }
    />
  );
}
