'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AccentIcon,
  ChevronUpIcon,
  CloseIcon,
  DangerIcon,
  InfoIcon,
  SuccessIcon,
  WarnIcon,
} from './Icons';

export type ToastTone = 'info' | 'success' | 'warn' | 'danger' | 'accent';

export interface ToastInput {
  tone?: ToastTone;
  title: string;
  description?: string;
  /** Milliseconds before auto-dismiss. Use 0 for persistent. Defaults to 0 for danger, 5000 otherwise. */
  duration?: number;
}

export interface ToastItem extends ToastInput {
  id: string;
  tone: ToastTone;
  duration: number;
}

const TONE_ICON: Record<ToastTone, React.ReactNode> = {
  info: <InfoIcon size={15} />,
  success: <SuccessIcon size={15} />,
  warn: <WarnIcon size={15} />,
  danger: <DangerIcon size={15} />,
  accent: <AccentIcon size={15} />,
};

export function ToastCard({
  item,
  stackIndex,
  offsetPx,
  stackExpanded,
  onHeight,
  onDismiss,
  registerCloseRef,
}: {
  item: ToastItem;
  stackIndex: number;
  offsetPx: number;
  stackExpanded: boolean;
  onHeight: (id: string, height: number) => void;
  onDismiss: (id: string, fromUser: boolean) => void;
  registerCloseRef: (id: string, node: HTMLButtonElement | null) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);
  const timerRef = useRef<number | null>(null);
  const [expanded, setExpanded] = useState(false);
  const detailsId = `so-toast-desc-${item.id}`;

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const scheduleTimer = useCallback(() => {
    clearTimer();
    if (item.duration <= 0 || pausedRef.current || expanded || stackExpanded) return;
    timerRef.current = window.setTimeout(() => {
      onDismiss(item.id, false);
    }, item.duration);
  }, [clearTimer, expanded, item.duration, item.id, onDismiss, stackExpanded]);

  useEffect(() => {
    scheduleTimer();
    return () => {
      clearTimer();
    };
  }, [clearTimer, scheduleTimer]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const report = () => onHeight(item.id, el.offsetHeight);
    report();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(report);
    ro.observe(el);
    return () => ro.disconnect();
  }, [item.id, onHeight, expanded]);

  const handlePause = () => {
    pausedRef.current = true;
    clearTimer();
  };

  const handleResume = (event: React.FocusEvent<HTMLDivElement> | React.MouseEvent<HTMLDivElement>) => {
    if ('relatedTarget' in event && event.relatedTarget instanceof Node) {
      if (ref.current?.contains(event.relatedTarget)) return;
    }
    pausedRef.current = false;
    scheduleTimer();
  };

  const hasDetails = Boolean(item.description);
  const clampedFront = Math.min(stackIndex, 3);
  const style = {
    '--toast-index': String(clampedFront),
    '--toast-offset': `${offsetPx}px`,
    zIndex: String(50 - stackIndex),
  } as React.CSSProperties;

  return (
    <div
      ref={ref}
      id={`so-toast-${item.id}`}
      className={`so-toast so-toast-${item.tone}`}
      style={style}
      data-index={clampedFront}
      data-hidden={stackIndex >= 3 && !stackExpanded ? 'true' : 'false'}
      data-expanded={expanded ? 'true' : 'false'}
      role={item.tone === 'danger' ? 'alert' : 'status'}
      onMouseEnter={handlePause}
      onMouseLeave={handleResume}
      onFocus={handlePause}
      onBlur={handleResume}
    >
      <div className="so-toast-row">
        <span className="so-toast-icon" aria-hidden="true">
          {TONE_ICON[item.tone]}
        </span>
        <span className="so-toast-title">{item.title}</span>
        <div className="so-toast-actions">
          {hasDetails ? (
            <button
              type="button"
              className="so-toast-toggle"
              aria-expanded={expanded}
              aria-controls={detailsId}
              aria-label={
                expanded
                  ? `Hide details for ${item.title}`
                  : `Show details for ${item.title}`
              }
              onClick={() => setExpanded((prev) => !prev)}
            >
              <ChevronUpIcon size={15} />
            </button>
          ) : null}
          <button
            ref={(node) => registerCloseRef(item.id, node)}
            type="button"
            className="so-toast-close"
            aria-label={`Dismiss notification: ${item.title}`}
            onClick={() => onDismiss(item.id, true)}
          >
            <CloseIcon size={15} />
          </button>
        </div>
      </div>
      {hasDetails ? (
        <div id={detailsId} className="so-toast-details" aria-hidden={!expanded}>
          <div className="so-toast-details-inner">
            <span className="so-toast-desc">{item.description}</span>
          </div>
        </div>
      ) : null}
    </div>
  );
}
