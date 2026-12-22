import React from 'react';

export type AlertTone = 'info' | 'success' | 'warn' | 'danger' | 'accent';

export interface AlertProps {
  tone?: AlertTone;
  title?: string;
  icon?: React.ReactNode;
  /** Opt-in live region role for dynamic alerts only; leave unset for static banners. */
  role?: 'status' | 'alert';
  children: React.ReactNode;
}

export function Alert({ tone = 'info', title, icon, role, children }: AlertProps) {
  return (
    <div className={`so-alert so-alert-${tone}`} role={role}>
      {icon && <span aria-hidden="true">{icon}</span>}
      <div className="so-alert-body">
        {title && <span className="so-alert-title">{title}</span>}
        <span>{children}</span>
      </div>
    </div>
  );
}
