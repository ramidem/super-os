'use client';

import Link from 'next/link';
import {
  ActivityIcon,
  CheckIcon,
  Card,
  ChevronIcon,
  SparklesIcon,
} from '@super-os/ui';
import { ACCENT_OPTIONS, useSettings, type AppId } from '../settings/SettingsProvider';

const PORTS_URL = (process.env.NEXT_PUBLIC_PORTS_URL ?? 'http://localhost:3001').replace(/\/$/, '');
const TASKS_URL = (process.env.NEXT_PUBLIC_TASKS_URL ?? 'http://localhost:3002').replace(/\/$/, '');

const APPS: Array<{
  id: AppId;
  href: string;
  title: string;
  description: string;
  icon: React.ReactNode;
}> = [
  {
    id: 'ports',
    href: PORTS_URL,
    title: 'Super Ports',
    description:
      'URL pinger with live status, latency, and configurable interval.',
    icon: <ActivityIcon size={20} />,
  },
  {
    id: 'tasks',
    href: TASKS_URL,
    title: 'Super Tasks',
    description:
      'Prioritized tasks, quick actions, and daily brief backed by API.',
    icon: <CheckIcon size={20} />,
  },
  {
    id: 'design',
    href: '/design',
    title: 'Super Design',
    description:
      'Tokens, components, charts, icons, stacked toasts, and accessible forms.',
    icon: <SparklesIcon size={20} />,
  },
];

function swatchFor(colorId: string): string {
  return ACCENT_OPTIONS.find((o) => o.id === colorId)?.swatch ?? '#ffcc00';
}

export function HomeHub() {
  const { appAccents } = useSettings();

  return (
    <section className="design-grid-2" aria-label="Super OS modules">
      {APPS.map((app) => {
        const swatch = swatchFor(appAccents[app.id]);
        const card = (
          <Card>
            <div className="so-list-item" style={{ padding: 0, border: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <span
                  aria-hidden="true"
                  className="hub-app-icon"
                  style={{
                    background: `color-mix(in srgb, ${swatch} 18%, transparent)`,
                    color: swatch,
                  }}
                >
                  {app.icon}
                </span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: '1.02rem' }}>
                    {app.title}
                  </div>
                  <div
                    className="so-secondary"
                    style={{ fontSize: '0.86rem', marginTop: '0.15rem' }}
                  >
                    {app.description}
                  </div>
                </div>
                <ChevronIcon size={18} />
              </div>
            </div>
          </Card>
        );
        return app.href.startsWith('http') ? (
          <a key={app.href} href={app.href} className="hub-link">
            {card}
          </a>
        ) : (
          <Link key={app.href} href={app.href} className="hub-link">
            {card}
          </Link>
        );
      })}
    </section>
  );
}
