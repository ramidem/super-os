'use client';

import Link from 'next/link';
import { AppHeader, createSuperOsHeaderItems } from '@super-os/ui';
import { ThemeToggle } from './ThemeToggle';

const DROPDOWN_APPS = createSuperOsHeaderItems({
  currentApp: 'ports',
  osUrl: process.env.NEXT_PUBLIC_OS_URL ?? 'http://localhost:3000',
  tasksUrl: process.env.NEXT_PUBLIC_TASKS_URL ?? 'http://localhost:3002',
});

export function AppShellHeader({
  currentId,
  statusPill,
  trailing,
}: {
  currentId: 'ports';
  statusPill?: React.ReactNode;
  trailing?: React.ReactNode;
}) {
  return (
    <AppHeader
      currentId={currentId}
      items={DROPDOWN_APPS}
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
