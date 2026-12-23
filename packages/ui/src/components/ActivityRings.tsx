import React from "react";

export interface RingMetric {
  id: string;
  label: string;
  /** Progress from 0 to 1 (values > 1 clamp visually to 1). */
  progress: number;
  color: string;
  trackColor: string;
}

export interface ActivityRingsProps {
  rings: RingMetric[];
  size?: number;
  ariaLabel?: string;
}

export function ActivityRings({
  rings,
  size = 136,
  ariaLabel = "Activity rings",
}: ActivityRingsProps) {
  const center = 70;
  const radii = [56, 42, 28];

  return (
    <svg
      className="so-rings-svg"
      style={{ width: size, height: size }}
      viewBox="0 0 140 140"
      role="img"
      aria-label={ariaLabel}
    >
      {rings.slice(0, 3).map((ring, idx) => {
        const r = radii[idx];
        const circumference = 2 * Math.PI * r;
        const clamped = Math.max(0, Math.min(1, ring.progress));
        const offset = circumference * (1 - clamped);
        return (
          <g key={ring.id}>
            <circle
              className="so-ring-track"
              cx={center}
              cy={center}
              r={r}
              stroke={ring.trackColor}
            />
            <circle
              className="so-ring-fill"
              cx={center}
              cy={center}
              r={r}
              stroke={ring.color}
              strokeDasharray={circumference}
              strokeDashoffset={offset}
            />
          </g>
        );
      })}
    </svg>
  );
}
