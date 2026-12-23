'use client';

import React from 'react';
import { AppSwitcher } from './AppSwitcher';

export interface AppHeaderItem {
  id: string;
  label: string;
  href: string;
  description?: string;
  icon?: React.ReactNode;
  separatorBefore?: boolean;
}

export interface AppHeaderProps {
  currentId: string;
  currentItem?: AppHeaderItem;
  items: AppHeaderItem[];
  center?: React.ReactNode;
  statusPill?: React.ReactNode;
  trailing?: React.ReactNode;
  themeToggle?: React.ReactNode;
  renderLink?: (
    item: AppHeaderItem,
    props: {
      className: string;
      'aria-current': 'page' | undefined;
      onClick: () => void;
      children: React.ReactNode;
    },
  ) => React.ReactNode;
}

export function AppHeader({
  currentId,
  currentItem,
  items,
  center,
  statusPill,
  trailing,
  themeToggle,
  renderLink,
}: AppHeaderProps) {
  const current =
    currentItem ?? items.find((item) => item.id === currentId) ?? items[0];

  return (
    <header className="so-app-header">
      <AppSwitcher current={current} items={items} renderLink={renderLink} />

      {center || statusPill ? (
        <div className="so-app-header-sub">
          {center ? <div className="so-app-header-center">{center}</div> : null}
          {statusPill ? <span className="so-app-status-pill">{statusPill}</span> : null}
        </div>
      ) : null}

      {trailing || themeToggle ? (
        <div className="so-app-header-toggle">
          {trailing ? <div className="so-app-header-trailing">{trailing}</div> : null}
          {themeToggle}
        </div>
      ) : null}
    </header>
  );
}
