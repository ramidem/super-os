import React from 'react';

export interface ListGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export function ListGroup({ className = '', children, ...props }: ListGroupProps) {
  return (
    <div className={`so-list-group ${className}`.trim()} {...props}>
      {children}
    </div>
  );
}

export interface ListRowProps {
  leading?: React.ReactNode;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  trailing?: React.ReactNode;
  /** Shift hairline divider right to align with text when leading media is present. */
  insetDivider?: boolean;
}

export function ListRow({
  leading,
  title,
  subtitle,
  trailing,
  insetDivider = false,
}: ListRowProps) {
  return (
    <div className="so-row" data-inset={insetDivider || Boolean(leading)}>
      {leading && <div>{leading}</div>}
      <div className="so-row-content">
        <div className="so-row-title">{title}</div>
        {subtitle && <div className="so-row-subtitle">{subtitle}</div>}
      </div>
      {trailing && <div className="so-row-trailing">{trailing}</div>}
    </div>
  );
}
