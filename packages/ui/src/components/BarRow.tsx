import React from 'react';

export interface BarRowProps {
  label: string;
  valueLabel: string;
  /** Width percentage from 0 to 100. */
  percent: number;
  color: string;
}

export function BarRow({ label, valueLabel, percent, color }: BarRowProps) {
  const clamped = Math.max(0, Math.min(100, percent));
  return (
    <div className="so-bar-row">
      <span className="so-secondary">{label}</span>
      <div className="so-bar-track" aria-hidden="true">
        <div
          className="so-bar-fill"
          style={{ width: `${clamped}%`, backgroundColor: color }}
        />
      </div>
      <span style={{ fontWeight: 600 }}>{valueLabel}</span>
    </div>
  );
}
