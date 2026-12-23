"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";

export function useTapExpand(onTap?: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState(false);

  // Collapse on click, not blur, so the layout never shifts under a pressed button.
  useEffect(() => {
    if (!expanded) return;
    const collapse = (e: Event) => {
      if (!e.composedPath().includes(ref.current as HTMLDivElement)) setExpanded(false);
    };
    document.addEventListener("click", collapse, true);
    return () => document.removeEventListener("click", collapse, true);
  }, [expanded]);

  const onClick = (e: MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    // Only controls inside the row count: a row in a sheet has a dialog ancestor.
    const control = target.closest("button, a, input, textarea, label, form, dialog");
    if (control && e.currentTarget.contains(control)) return;
    if (target.closest(".tasks-gtd-card, .tasks-gtd-flat") !== e.currentTarget) return;
    if (onTap) onTap();
    else setExpanded((prev) => !prev);
  };

  return { ref, expanded, expand: () => setExpanded(true), onClick };
}
