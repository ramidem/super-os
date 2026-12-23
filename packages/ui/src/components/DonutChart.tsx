"use client";

import React from "react";
import { Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { tooltipStyle } from "./chartTooltip";

const RING = { innerRadius: "64%", outerRadius: "84%", stroke: "none" };
const TRACK = [{ value: 1, fill: "var(--so-field)" }];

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
  const slices = segments.map((s) => ({ name: s.label, value: s.value, fill: s.color }));

  return (
    <div className="so-donut-wrap">
      <div className="so-donut-frame" style={{ width: size, height: size }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart title={label}>
            <Pie
              {...RING}
              data={TRACK}
              dataKey="value"
              tooltipType="none"
              isAnimationActive={false}
            />
            <Pie {...RING} data={slices} dataKey="value" startAngle={90} endAngle={-270} />
            <Tooltip contentStyle={tooltipStyle} wrapperStyle={{ zIndex: 1 }} />
          </PieChart>
        </ResponsiveContainer>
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
