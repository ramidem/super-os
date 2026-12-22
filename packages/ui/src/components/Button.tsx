import React from 'react';

export type ButtonVariant =
  | 'accent'
  | 'tint'
  | 'exercise'
  | 'move'
  | 'stand'
  | 'danger'
  | 'soft';

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
}

export function Button({
  variant = 'soft',
  type = 'button',
  className = '',
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`so-btn so-btn-${variant} ${className}`.trim()}
      {...props}
    >
      {children}
    </button>
  );
}
