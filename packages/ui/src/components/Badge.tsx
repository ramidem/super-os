import React from 'react';

export type BadgeTone = 'muted' | 'accent' | 'move' | 'exercise' | 'stand' | 'danger';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
}

export function Badge({
  tone = 'muted',
  className = '',
  children,
  ...props
}: BadgeProps) {
  return (
    <span className={`so-badge so-badge-${tone} ${className}`.trim()} {...props}>
      {children}
    </span>
  );
}
