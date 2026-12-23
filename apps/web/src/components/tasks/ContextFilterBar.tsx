"use client";

import { Pill } from "@super-os/ui";

export function ContextFilterBar({
  tags,
  value,
  onChange,
}: {
  tags: string[];
  value: string;
  onChange: (next: string) => void;
}) {
  return (
    <div className="tasks-filters" aria-label="Context filters">
      <button type="button" className="tasks-filter-btn" onClick={() => onChange("all")}>
        <Pill tone={value === "all" ? "accent" : "muted"}>all</Pill>
      </button>
      {tags.map((tag) => (
        <button key={tag} type="button" className="tasks-filter-btn" onClick={() => onChange(tag)}>
          <Pill tone={value === tag ? "accent" : "muted"}>@{tag}</Pill>
        </button>
      ))}
      <button type="button" className="tasks-filter-btn" onClick={() => onChange("flagged")}>
        <Pill tone={value === "flagged" ? "accent" : "muted"}>flagged</Pill>
      </button>
    </div>
  );
}
