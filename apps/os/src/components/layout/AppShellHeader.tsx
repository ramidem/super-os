'use client';

import Link from 'next/link';
import {
  ActivityIcon,
  CheckIcon,
  AppHeader,
  LayoutGridIcon,
  SettingsIcon,
  SparklesIcon,
  type AppHeaderItem,
} from '@super-os/ui';
import type { AppId } from '../settings/SettingsProvider';
import { ThemeToggle } from './ThemeToggle';

export type HeaderPageId = AppId | 'settings';

const PORTS_URL = (process.env.NEXT_PUBLIC_PORTS_URL ?? 'http://localhost:3001').replace(/\/$/, '');
const TASKS_URL = (process.env.NEXT_PUBLIC_TASKS_URL ?? 'http://localhost:3002').replace(/\/$/, '');

const HOME_ITEM: AppHeaderItem = {
  id: 'os',
  label: 'Super OS',
  href: '/',
  description: 'Overview & apps',
  icon: <LayoutGridIcon size={17} />,
};

const APP_ITEMS: AppHeaderItem[] = [
  {
    id: 'ports',
    label: 'Super Ports',
    href: PORTS_URL,
    description: 'URL pinger & uptime',
    icon: <ActivityIcon size={17} />,
  },
  {
    id: 'tasks',
    label: 'Super Tasks',
    href: TASKS_URL,
    description: 'Prioritized tasks & brief',
    icon: <CheckIcon size={17} />,
  },
]
  .sort((a, b) => a.label.localeCompare(b.label))
  .map((item, idx) => (idx === 0 ? { ...item, separatorBefore: true } : item));

const FOOTER_ITEMS: AppHeaderItem[] = [
  {
    id: 'design',
    label: 'Super Design',
    href: '/design',
    description: 'Tokens & components',
    icon: <SparklesIcon size={17} />,
    separatorBefore: true,
  },
  {
    id: 'settings',
    label: 'Settings',
    href: '/settings',
    description: 'Appearance, colors & API',
    icon: <SettingsIcon size={17} />,
  },
];

export const SUPER_OS_DROPDOWN_APPS: AppHeaderItem[] = [
  HOME_ITEM,
  ...APP_ITEMS,
  ...FOOTER_ITEMS,
];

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
      renderLink={(item, props) => (
        item.href.startsWith('http') ? (
          <a href={item.href} role="menuitem" {...props} />
        ) : (
          <Link href={item.href} role="menuitem" {...props} />
        )
      )}
    />
  );
}
