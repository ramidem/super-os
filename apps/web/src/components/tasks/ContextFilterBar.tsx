"use client";

import { useId } from "react";
import { FilterIcon, Pill } from "@super-os/ui";

export function ContextFilterBar({
  tags,
  value,
  onChange,
}: {
  tags: string[];
  value: string[];
  onChange: (next: string[]) => void;
}) {
  const cardId = useId();
  const options = [...new Set(["flagged", ...tags, ...value])];
  const chip = (key: string, label: string, on: boolean, next: string[]) => (
    <button
      key={key}
      type="button"
      className="tasks-filter-btn"
      aria-pressed={on}
      onClick={() => onChange(next)}
    >
      <Pill tone={on ? "accent" : "muted"}>{label}</Pill>
    </button>
  );

  return (
    <>
      <button
        type="button"
        className="tasks-filter-toggle"
        popoverTarget={cardId}
        aria-label={`Filters, ${value.length} on`}
        title="Filters"
      >
        <FilterIcon size={18} />
        {value.length > 0 && <sup className="tasks-tab-count">{value.length}</sup>}
      </button>
      <div id={cardId} popover="auto" className="tasks-filter-card" aria-label="Context filters">
        {chip("all", "all", value.length === 0, [])}
        {options.map((key) => {
          const on = value.includes(key);
          return chip(
            key,
            key === "flagged" ? key : `#${key}`,
            on,
            on ? value.filter((v) => v !== key) : [...value, key],
          );
        })}
      </div>
    </>
  );
}
