import { useEffect, useRef, useState, type ReactNode } from "react";

export function useScrollArrows(content: ReactNode) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ left: false, right: false });

  const update = () => {
    const el = scrollerRef.current;
    if (!el) return;
    const next = {
      left: el.scrollLeft > 1,
      right: el.scrollLeft + el.clientWidth < el.scrollWidth - 1,
    };
    setEdges((prev) =>
      prev.left === next.left && prev.right === next.right ? prev : next,
    );
  };

  useEffect(() => {
    const observer = new ResizeObserver(update);
    const el = scrollerRef.current;
    for (const node of [el, ...(el?.children ?? [])]) {
      if (node) observer.observe(node);
    }
    return () => observer.disconnect();
  }, [content]);

  const scrollByPage = (direction: -1 | 1) => {
    const el = scrollerRef.current;
    el?.scrollBy({ left: direction * el.clientWidth * 0.8 });
  };

  return { scrollerRef, edges, update, scrollByPage };
}
