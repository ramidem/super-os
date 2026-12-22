import React from 'react';

export type AvatarTone = 'accent' | 'stand' | 'exercise' | 'move' | 'purple' | 'muted';

export interface AvatarProps {
  label: string;
  size?: 'sm' | 'md' | 'lg';
  tone?: AvatarTone;
}

export function Avatar({ label, size = 'md', tone = 'accent' }: AvatarProps) {
  return (
    <span
      className={`so-avatar-circle so-avatar-${size} so-avatar-tone-${tone}`}
      aria-hidden="true"
    >
      {label}
    </span>
  );
}
