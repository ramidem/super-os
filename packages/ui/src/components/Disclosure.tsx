import React from 'react';
import { ChevronIcon } from './Icons';

export interface DisclosureProps {
  title: React.ReactNode;
  trailing?: React.ReactNode;
  defaultOpen?: boolean;
  children: React.ReactNode;
}

export function Disclosure({
  title,
  trailing,
  defaultOpen = false,
  children,
}: DisclosureProps) {
  return (
    <details className="so-disclosure" open={defaultOpen}>
      <summary>
        <span style={{ flex: 1 }}>{title}</span>
        {trailing}
        <ChevronIcon />
      </summary>
      <div className="so-disclosure-body">{children}</div>
    </details>
  );
}
