import React from "react";

export interface BarRowProps {
  label: string;
  valueLabel: React.ReactNode;
  /** Width percentage from 0 to 100. */
  percent: number;
  color?: string;
  /** Longer wording of the value, for hover and screen readers. */
  detail?: string;
  /** Replaces the single fill with side by side parts. */
  segments?: { percent: number; color: string }[];
  /** Makes the whole row a button. */
  onSelect?: () => void;
}

export function BarRow({
  label,
  valueLabel,
  percent,
  color,
  detail,
  segments,
  onSelect,
}: BarRowProps) {
  const clamped = Math.max(0, Math.min(100, percent));
  const Row = onSelect ? "button" : "div";
  return (
    <Row
      className={`so-bar-row${onSelect ? " so-bar-row-button" : ""}`}
      title={detail}
      {...(onSelect ? { type: "button" as const, onClick: onSelect } : {})}
    >
      <span className="so-secondary">{label}</span>
      <div className="so-bar-track" aria-hidden="true">
        {segments ? (
          segments.map((part) => (
            <div
              key={part.color}
              style={{ width: `${part.percent}%`, backgroundColor: part.color }}
            />
          ))
        ) : (
          <div className="so-bar-fill" style={{ width: `${clamped}%`, backgroundColor: color }} />
        )}
      </div>
      <span style={{ fontWeight: 600, textAlign: "end" }}>
        {valueLabel}
        {detail ? <span className="so-visually-hidden">, {detail}</span> : null}
      </span>
    </Row>
  );
}
