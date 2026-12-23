import React, { useId } from "react";
import { linePath } from "./linePath";

export { DonutChart, type DonutChartProps, type DonutSegment } from "./DonutChart";
export { LineChart, type LineChartProps } from "./LineChart";

export interface SparklineProps {
  values: number[];
  color?: string;
  height?: number;
  label?: string;
  showArea?: boolean;
}

export function Sparkline({
  values,
  color = "var(--so-stand)",
  height = 56,
  label = "Trend sparkline",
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

  const lineD = linePath(pts);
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
  color = "var(--so-exercise)",
  height = 160,
  label = "Bar chart",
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
