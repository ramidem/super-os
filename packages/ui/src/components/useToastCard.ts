"use client";

import type React from "react";
import { useCallback, useEffect, useRef, useState } from "react";

export function useToastCard({
  id,
  duration,
  stackExpanded,
  onHeight,
  onDismiss,
}: {
  id: string;
  duration: number;
  stackExpanded: boolean;
  onHeight: (id: string, height: number) => void;
  onDismiss: (id: string, fromUser: boolean) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);
  const timerRef = useRef<number | null>(null);
  const [expanded, setExpanded] = useState(false);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const scheduleTimer = useCallback(() => {
    clearTimer();
    if (duration <= 0 || pausedRef.current || expanded || stackExpanded) return;
    timerRef.current = window.setTimeout(() => {
      onDismiss(id, false);
    }, duration);
  }, [clearTimer, duration, expanded, id, onDismiss, stackExpanded]);

  useEffect(() => {
    scheduleTimer();
    return () => {
      clearTimer();
    };
  }, [clearTimer, scheduleTimer]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const report = () => onHeight(id, el.offsetHeight);
    report();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(report);
    ro.observe(el);
    return () => ro.disconnect();
  }, [id, onHeight, expanded]);

  const handlePause = () => {
    pausedRef.current = true;
    clearTimer();
  };

  const handleResume = (
    event: React.FocusEvent<HTMLDivElement> | React.MouseEvent<HTMLDivElement>,
  ) => {
    if ("relatedTarget" in event && event.relatedTarget instanceof Node) {
      if (ref.current?.contains(event.relatedTarget)) return;
    }
    pausedRef.current = false;
    scheduleTimer();
  };

  return {
    ref,
    expanded,
    setExpanded,
    handlePause,
    handleResume,
  };
}
