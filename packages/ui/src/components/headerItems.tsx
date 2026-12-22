import type { AppHeaderItem } from './AppHeader';
import {
  ActivityIcon,
  CheckIcon,
  LayoutGridIcon,
  SettingsIcon,
  SparklesIcon,
} from './Icons';

export interface SuperOsHeaderItemsOptions {
  currentApp: 'os' | 'ports' | 'tasks';
  osUrl?: string;
  portsUrl?: string;
  tasksUrl?: string;
}

const stripTrailingSlash = (url: string) => url.replace(/\/$/, '');

export function createSuperOsHeaderItems({
  currentApp,
  osUrl = 'http://localhost:3000',
  portsUrl = 'http://localhost:3001',
  tasksUrl = 'http://localhost:3002',
}: SuperOsHeaderItemsOptions): AppHeaderItem[] {
  const osBase = stripTrailingSlash(osUrl);
  const portsBase = stripTrailingSlash(portsUrl);
  const tasksBase = stripTrailingSlash(tasksUrl);

  return [
    {
      id: 'os',
      label: 'Super OS',
      href: currentApp === 'os' ? '/' : osBase,
      description: 'Overview & apps',
      icon: <LayoutGridIcon size={17} />,
    },
    {
      id: 'ports',
      label: 'Super Ports',
      href: currentApp === 'ports' ? '/' : portsBase,
      description: 'URL pinger & uptime',
      icon: <ActivityIcon size={17} />,
      separatorBefore: true,
    },
    {
      id: 'tasks',
      label: 'Super Tasks',
      href: currentApp === 'tasks' ? '/' : tasksBase,
      description: 'Prioritized tasks & brief',
      icon: <CheckIcon size={17} />,
    },
    {
      id: 'design',
      label: 'Super Design',
      href: currentApp === 'os' ? '/design' : `${osBase}/design`,
      description: 'Tokens & components',
      icon: <SparklesIcon size={17} />,
      separatorBefore: true,
    },
    {
      id: 'settings',
      label: 'Settings',
      href: currentApp === 'os' ? '/settings' : `${osBase}/settings`,
      description: 'Appearance, colors & API',
      icon: <SettingsIcon size={17} />,
    },
  ];
}
