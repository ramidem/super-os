import React from "react";

export interface SegmentedOption<T extends string = string> {
  value: T;
  label: string;
  badge?: React.ReactNode;
}

export interface SegmentedNavProps<T extends string = string> {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel?: string;
}

export function SegmentedNav<T extends string = string>({
  options,
  value,
  onChange,
  ariaLabel = "View switcher",
}: SegmentedNavProps<T>) {
  return (
    <nav className="so-nav-pills" aria-label={ariaLabel}>
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={active}
            data-active={active}
            onClick={() => onChange(opt.value)}
          >
            {opt.label}
            {opt.badge}
          </button>
        );
      })}
    </nav>
  );
}
