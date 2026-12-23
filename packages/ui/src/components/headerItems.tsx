import type { AppHeaderItem } from './AppHeader';
import {
  CheckIcon,
  LayoutGridIcon,
  SettingsIcon,
  SparklesIcon,
} from './Icons';

export interface SuperOsHeaderItemsOptions {
  currentApp?: 'os' | 'web' | 'tasks';
  osUrl?: string;
  tasksUrl?: string;
}

export function createSuperOsHeaderItems(
  _options: SuperOsHeaderItemsOptions = {},
): AppHeaderItem[] {
  return [
    {
      id: 'os',
      label: 'Super OS',
      href: '/',
      description: 'Overview & apps',
      icon: <LayoutGridIcon size={17} />,
    },
    {
      id: 'tasks',
      label: 'Super Tasks',
      href: '/tasks',
      description: 'Prioritized tasks & brief',
      icon: <CheckIcon size={17} />,
      separatorBefore: true,
    },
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
}
