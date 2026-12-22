'use client';

import {
  ActivityIcon,
  CheckIcon,
  AppHeader,
  LayoutGridIcon,
  SettingsIcon,
  SparklesIcon,
  type AppHeaderItem,
} from '@super-os/ui';
import { ThemeToggle } from './ThemeToggle';

const OS_URL = (process.env.NEXT_PUBLIC_OS_URL ?? 'http://localhost:3000').replace(/\/$/, '');
const TASKS_URL = (process.env.NEXT_PUBLIC_TASKS_URL ?? 'http://localhost:3002').replace(/\/$/, '');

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
    href: '/',
    description: 'URL pinger & uptime',
    icon: <ActivityIcon size={17} />,
    separatorBefore: true,
  },
  {
    id: 'tasks',
    label: 'Super Tasks',
    href: TASKS_URL,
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
      renderLink={(item, props) => (
        <a href={item.href} role="menuitem" {...props} />
      )}
    />
  );
}
