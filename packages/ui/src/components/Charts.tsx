import React, { useId } from 'react';

export interface SparklineProps {
  values: number[];
  color?: string;
  height?: number;
  label?: string;
  showArea?: boolean;
}

export function Sparkline({
  values,
  color = 'var(--so-stand)',
  height = 56,
  label = 'Trend sparkline',
  showArea = true,
}: SparklineProps) {
  const gradId = useId();
  const safe = values.length > 1 ? values : [0, values[0] ?? 0];
  const min = Math.min(...safe);
  const max = Math.max(...safe);
  const range = max - min || 1;
  const w = 240;
  const h = 64;
  const padY = 8;
  const padX = 4;

  const pts = safe.map((v, i) => {
    const x = padX + (i / (safe.length - 1)) * (w - padX * 2);
    const y = h - padY - ((v - min) / range) * (h - padY * 2);
    return { x, y };
  });

  const lineD = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  const areaD = `${lineD} L ${pts[pts.length - 1].x.toFixed(1)} ${h} L ${pts[0].x.toFixed(1)} ${h} Z`;
  const last = pts[pts.length - 1];

  return (
    <svg
      className="so-chart-svg"
      style={{ height }}
      viewBox={`0 0 ${w} ${h}`}
      role="img"
      aria-label={label}
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.28" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      {showArea && <path d={areaD} fill={`url(#${gradId})`} />}
      <path
        d={lineD}
        fill="none"
        stroke={color}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={last.x} cy={last.y} r="3.5" fill={color} />
    </svg>
  );
}

export interface BarChartDatum {
  label: string;
  value: number;
  color?: string;
}

export interface BarChartProps {
  data: BarChartDatum[];
  color?: string;
  height?: number;
  label?: string;
  formatValue?: (v: number) => string;
}

export function BarChart({
  data,
  color = 'var(--so-exercise)',
  height = 160,
  label = 'Bar chart',
  formatValue = (v) => String(v),
}: BarChartProps) {
  const max = Math.max(...data.map((d) => d.value), 1);

  return (
    <div className="so-barchart" role="img" aria-label={label} style={{ minHeight: height }}>
      {data.map((item) => {
        const pct = Math.max(4, (item.value / max) * 100);
        return (
          <div className="so-barchart-col" key={item.label}>
            <span className="so-barchart-val">{formatValue(item.value)}</span>
            <div className="so-barchart-track">
              <div
                className="so-barchart-bar"
                style={{
                  height: `${pct}%`,
                  backgroundColor: item.color ?? color,
                }}
              />
            </div>
            <span className="so-barchart-label">{item.label}</span>
          </div>
        );
      })}
    </div>
  );
}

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
  label = 'Breakdown donut chart',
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
    const prevFraction =
      acc.length > 0 ? acc[acc.length - 1].dash / circumference : 0;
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
        <svg
          className="so-donut-svg"
          viewBox="0 0 140 140"
          role="img"
          aria-label={label}
        >
          <circle
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            stroke="var(--so-field)"
            strokeWidth="14"
          />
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
              <span className="so-donut-dot" style={{ backgroundColor: seg.color }} aria-hidden="true" />
              <span style={{ flex: 1 }}>{seg.label}</span>
              <span className="so-secondary">{pct}%</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export interface LineChartProps {
  values: number[];
  labels?: string[];
  color?: string;
  goal?: number;
  label?: string;
  height?: number;
}

export function LineChart({
  values,
  labels,
  color = 'var(--so-move)',
  goal,
  label = 'Line chart',
  height = 156,
}: LineChartProps) {
  const gradId = useId();
  const safe = values.length > 1 ? values : [0, values[0] ?? 0];
  const allVals = goal !== undefined ? [...safe, goal] : safe;
  const min = Math.min(...allVals);
  const max = Math.max(...allVals);
  const range = max - min || 1;
  const w = 360;
  const h = 132;
  const padX = 12;
  const padY = 14;

  const toY = (v: number) => h - padY - ((v - min) / range) * (h - padY * 2);
  const pts = safe.map((v, i) => ({
    x: padX + (i / (safe.length - 1)) * (w - padX * 2),
    y: toY(v),
  }));

  const lineD = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  const areaD = `${lineD} L ${pts[pts.length - 1].x.toFixed(1)} ${h - padY} L ${pts[0].x.toFixed(1)} ${h - padY} Z`;

  return (
    <div className="so-linechart">
      <svg
        className="so-chart-svg"
        style={{ height }}
        viewBox={`0 0 ${w} ${h}`}
        role="img"
        aria-label={label}
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.22" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        {goal !== undefined && (
          <line
            x1={padX}
            x2={w - padX}
            y1={toY(goal)}
            y2={toY(goal)}
            stroke="var(--so-text-secondary)"
            strokeWidth="1"
            strokeDasharray="4 4"
            opacity="0.6"
          />
        )}
        <path d={areaD} fill={`url(#${gradId})`} />
        <path
          d={lineD}
          fill="none"
          stroke={color}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {pts.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r="3" fill={color} />
        ))}
      </svg>
      {labels && labels.length > 0 && (
        <div className="so-linechart-axis">
          {labels.map((lbl) => (
            <span key={lbl}>{lbl}</span>
          ))}
        </div>
      )}
    </div>
  );
}
