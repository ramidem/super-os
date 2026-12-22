import React from 'react';

export interface ProgressBarProps {
  label?: string;
  valueLabel?: string;
  /** Progress percentage from 0 to 100. */
  percent: number;
  color?: string;
}

export function ProgressBar({
  label,
  valueLabel,
  percent,
  color = 'var(--so-stand)',
}: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, percent));
  return (
    <div className="so-progress">
      {(label || valueLabel) && (
        <div className="so-progress-head">
          <span className="so-secondary">{label}</span>
          <span style={{ fontWeight: 600 }}>{valueLabel ?? `${Math.round(clamped)}%`}</span>
        </div>
      )}
      <div
        className="so-bar-track"
        role="progressbar"
        aria-valuenow={Math.round(clamped)}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="so-bar-fill"
          style={{ width: `${clamped}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
}
