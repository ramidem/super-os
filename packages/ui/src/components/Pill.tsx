import React from 'react';

export type PillTone =
  | 'move'
  | 'exercise'
  | 'stand'
  | 'warn'
  | 'purple'
  | 'accent'
  | 'danger'
  | 'muted';

export interface PillProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: PillTone;
}

export function Pill({
  tone = 'muted',
  className = '',
  children,
  ...props
}: PillProps) {
  return (
    <span className={`so-pill so-pill-${tone} ${className}`.trim()} {...props}>
      {children}
    </span>
  );
}
