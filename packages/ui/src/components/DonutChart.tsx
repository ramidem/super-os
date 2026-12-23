import React from "react";

export interface DonutSegment {
  label: string;
  value: number;
  color: string;
}

export interface DonutChartProps {
  segments: DonutSegment[];
  centerValue: string;
  centerLabel: string;
  size?: number;
  label?: string;
}

export function DonutChart({
  segments,
  centerValue,
  centerLabel,
  size = 152,
  label = "Breakdown donut chart",
}: DonutChartProps) {
  const total = segments.reduce((sum, s) => sum + Math.max(0, s.value), 0) || 1;
  const r = 52;
  const cx = 70;
  const cy = 70;
  const circumference = 2 * Math.PI * r;
  const arcs = segments.reduce<
    Array<{ seg: DonutSegment; dash: number; gap: number; offset: number }>
  >((acc, seg) => {
    const prevCumulative = acc.length > 0 ? acc[acc.length - 1].offset / -circumference : 0;
    const prevFraction = acc.length > 0 ? acc[acc.length - 1].dash / circumference : 0;
    const start = prevCumulative + prevFraction;
    const fraction = Math.max(0, seg.value) / total;
    const dash = fraction * circumference;
    const gap = circumference - dash;
    const offset = -start * circumference;
    acc.push({ seg, dash, gap, offset });
    return acc;
  }, []);

  return (
    <div className="so-donut-wrap">
      <div className="so-donut-frame" style={{ width: size, height: size }}>
        <svg className="so-donut-svg" viewBox="0 0 140 140" role="img" aria-label={label}>
          <circle cx={cx} cy={cy} r={r} fill="none" stroke="var(--so-field)" strokeWidth="14" />
          {arcs.map(({ seg, dash, gap, offset }) => (
            <circle
              key={seg.label}
              className="so-donut-seg"
              cx={cx}
              cy={cy}
              r={r}
              fill="none"
              stroke={seg.color}
              strokeWidth="14"
              strokeDasharray={`${dash} ${gap}`}
              strokeDashoffset={offset}
            />
          ))}
        </svg>
        <div className="so-donut-center">
          <span className="so-donut-val">{centerValue}</span>
          <span className="so-stat-label">{centerLabel}</span>
        </div>
      </div>

      <ul className="so-donut-legend">
        {segments.map((seg) => {
          const pct = Math.round((Math.max(0, seg.value) / total) * 100);
          return (
            <li key={seg.label} className="so-donut-legend-row">
              <span
                className="so-donut-dot"
                style={{ backgroundColor: seg.color }}
                aria-hidden="true"
              />
              <span style={{ flex: 1 }}>{seg.label}</span>
              <span className="so-secondary">{pct}%</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
