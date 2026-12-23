"use client";

import React from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export interface TrendSeries {
  key: string;
  name: string;
  color: string;
}

export interface TrendChartProps {
  data: Array<Record<string, string | number>>;
  series: TrendSeries[];
  /** Key in each datum for the x axis. */
  xKey?: string;
  height?: number;
  label?: string;
}

const tick = { fill: "var(--so-text-secondary)", fontSize: 12 };

export function TrendChart({
  data,
  series,
  xKey = "label",
  height = 220,
  label = "Trend chart",
}: TrendChartProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} title={label} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
        <CartesianGrid vertical={false} stroke="var(--so-field)" />
        <XAxis dataKey={xKey} tick={tick} tickLine={false} axisLine={false} />
        <YAxis width={28} tick={tick} tickLine={false} axisLine={false} allowDecimals={false} />
        <Tooltip
          contentStyle={{
            background: "var(--so-field)",
            border: 0,
            borderRadius: "0.6rem",
            color: "inherit",
            fontSize: "0.82rem",
          }}
        />
        <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: "0.82rem" }} />
        {series.map((s) => (
          <Area
            key={s.key}
            dataKey={s.key}
            name={s.name}
            type="monotone"
            stroke={s.color}
            strokeWidth={2.5}
            fill={s.color}
            fillOpacity={0.15}
          />
        ))}
      </AreaChart>
    </ResponsiveContainer>
  );
}
