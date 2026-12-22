import React from 'react';

export interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  tone?: 'exercise' | 'stand' | 'accent';
  disabled?: boolean;
}

export function Toggle({
  checked,
  onChange,
  label,
  tone = 'exercise',
  disabled = false,
}: ToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      data-tone={tone}
      disabled={disabled}
      className="so-switch"
      onClick={() => onChange(!checked)}
    >
      <span className="so-switch-knob" aria-hidden="true" />
    </button>
  );
}
