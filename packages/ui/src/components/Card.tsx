import React from 'react';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'compact' | 'flush' | 'flush-compact';
}

export function Card({
  variant = 'default',
  className = '',
  children,
  ...props
}: CardProps) {
  const base =
    variant === 'compact'
      ? 'so-card-compact'
      : variant === 'flush'
        ? 'so-card-flush'
        : variant === 'flush-compact'
          ? 'so-card-flush-compact'
          : 'so-card';

  return (
    <div className={`${base} ${className}`.trim()} {...props}>
      {children}
    </div>
  );
}
