'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AppHeader, createSuperOsHeaderItems } from '@super-os/ui';
import { saveLastPage } from '../tasks/useTabNavigation';
import { ThemeToggle } from './ThemeToggle';

const DROPDOWN_APPS = createSuperOsHeaderItems({
  currentApp: 'tasks',
  osUrl: process.env.NEXT_PUBLIC_OS_URL ?? 'http://localhost:5550',
  portsUrl: process.env.NEXT_PUBLIC_PORTS_URL ?? 'http://localhost:5551',
});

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
  const isReviews = pathname?.startsWith('/reviews') ?? false;

  return (
    <AppHeader
      currentId={currentId}
      items={DROPDOWN_APPS}
      center={
        <nav
          aria-label="Tasks sections"
          style={{ display: 'inline-flex', gap: '0.25rem' }}
        >
          <Link
            href="/"
            className="so-header-link"
            aria-current={!isReports && !isReviews ? 'page' : undefined}
            onClick={() => saveLastPage('/')}
          >
            Tasks
          </Link>
          <Link
            href="/reviews"
            className="so-header-link"
            aria-current={isReviews ? 'page' : undefined}
            onClick={() => saveLastPage('/reviews')}
          >
            Reviews
          </Link>
          <Link
            href="/reports"
            className="so-header-link"
            aria-current={isReports ? 'page' : undefined}
            onClick={() => saveLastPage('/reports')}
          >
            Reports
          </Link>
        </nav>
      }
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
