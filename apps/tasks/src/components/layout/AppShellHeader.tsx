'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ActivityIcon,
  AppHeader,
  CheckIcon,
  LayoutGridIcon,
  SettingsIcon,
  SparklesIcon,
  type AppHeaderItem,
} from '@super-os/ui';
import { ThemeToggle } from './ThemeToggle';

const OS_URL = (process.env.NEXT_PUBLIC_OS_URL ?? 'http://localhost:3000').replace(/\/$/, '');
const PORTS_URL = (process.env.NEXT_PUBLIC_PORTS_URL ?? 'http://localhost:3001').replace(/\/$/, '');

const DROPDOWN_APPS: AppHeaderItem[] = [
  {
    id: 'os',
    label: 'Super OS',
    href: OS_URL,
    description: 'Overview & apps',
    icon: <LayoutGridIcon size={17} />,
  },
  {
    id: 'ports',
    label: 'Super Ports',
    href: PORTS_URL,
    description: 'URL pinger & uptime',
    icon: <ActivityIcon size={17} />,
    separatorBefore: true,
  },
  {
    id: 'tasks',
    label: 'Super Tasks',
    href: '/',
    description: 'Prioritized tasks & brief',
    icon: <CheckIcon size={17} />,
  },
  {
    id: 'design',
    label: 'Super Design',
    href: `${OS_URL}/design`,
    description: 'Tokens & components',
    icon: <SparklesIcon size={17} />,
    separatorBefore: true,
  },
  {
    id: 'settings',
    label: 'Settings',
    href: `${OS_URL}/settings`,
    description: 'Appearance, colors & API',
    icon: <SettingsIcon size={17} />,
  },
];

export function AppShellHeader({
  currentId,
  statusPill,
  trailing,
}: {
  currentId: 'tasks';
  statusPill?: React.ReactNode;
  trailing?: React.ReactNode;
}) {
  const pathname = usePathname();
  const isReports = pathname?.startsWith('/reports') ?? false;

  return (
    <AppHeader
      currentId={currentId}
      items={DROPDOWN_APPS}
      center={
        <nav aria-label="Tasks sections" style={{ display: 'inline-flex', gap: '0.25rem' }}>
          <Link
            href="/"
            className="so-header-link"
            aria-current={!isReports ? 'page' : undefined}
          >
            Tasks
          </Link>
          <Link
            href="/reports"
            className="so-header-link"
            aria-current={isReports ? 'page' : undefined}
          >
            Reports
          </Link>
        </nav>
      }
      statusPill={statusPill}
      trailing={trailing}
      themeToggle={<ThemeToggle />}
      renderLink={(item, props) => (
        <a href={item.href} role="menuitem" {...props} />
      )}
    />
  );
}
