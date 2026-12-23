"use client";

import type { ReactNode } from "react";
import { ChevronIcon } from "@super-os/ui";
import { useScrollArrows } from "./useScrollArrows";

export function ScrollRow({ children }: { children: ReactNode }) {
  const { scrollerRef, edges, update, scrollByPage } = useScrollArrows(children);
  const arrow = (direction: -1 | 1, active: boolean) =>
    active ? (
      <button
        type="button"
        className="tasks-scroll-arrow"
        data-side={direction < 0 ? "left" : "right"}
        aria-label={direction < 0 ? "Scroll left" : "Scroll right"}
        onClick={() => scrollByPage(direction)}
      >
        <ChevronIcon size={16} />
      </button>
    ) : null;

  return (
    <div className="tasks-scroll-row">
      {arrow(-1, edges.left)}
      <div ref={scrollerRef} className="tasks-tabs" onScroll={update}>
        {children}
      </div>
      {arrow(1, edges.right)}
    </div>
  );
}
