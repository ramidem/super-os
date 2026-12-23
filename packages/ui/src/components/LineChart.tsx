import React, { useId } from "react";
import { linePath } from "./linePath";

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
  color = "var(--so-move)",
  goal,
  label = "Line chart",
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

  const lineD = linePath(pts);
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
