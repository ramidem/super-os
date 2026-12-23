"use client";

import React from "react";
import {
  AccentIcon,
  ChevronUpIcon,
  CloseIcon,
  DangerIcon,
  InfoIcon,
  SuccessIcon,
  WarnIcon,
} from "./Icons";
import { useToastCard } from "./useToastCard";

export type ToastTone = "info" | "success" | "warn" | "danger" | "accent";

export interface ToastInput {
  tone?: ToastTone;
  title: string;
  description?: string;
  action?: { label: string; onClick: () => void };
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
  const { ref, expanded, setExpanded, handlePause, handleResume } = useToastCard({
    id: item.id,
    duration: item.duration,
    stackExpanded,
    onHeight,
    onDismiss,
  });
  const detailsId = `so-toast-desc-${item.id}`;
  const hasDetails = Boolean(item.description);
  const clampedFront = Math.min(stackIndex, 3);
  const style = {
    "--toast-index": String(clampedFront),
    "--toast-offset": `${offsetPx}px`,
    zIndex: String(50 - stackIndex),
  } as React.CSSProperties;

  return (
    <div
      ref={ref}
      id={`so-toast-${item.id}`}
      className={`so-toast so-toast-${item.tone}`}
      style={style}
      data-index={clampedFront}
      data-hidden={stackIndex >= 3 && !stackExpanded ? "true" : "false"}
      data-expanded={expanded ? "true" : "false"}
      role={item.tone === "danger" ? "alert" : "status"}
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
          {item.action ? (
            <button
              type="button"
              className="so-toast-action"
              onClick={() => {
                item.action?.onClick();
                onDismiss(item.id, true);
              }}
            >
              {item.action.label}
            </button>
          ) : null}
          {hasDetails ? (
            <button
              type="button"
              className="so-toast-toggle"
              aria-expanded={expanded}
              aria-controls={detailsId}
              aria-label={
                expanded ? `Hide details for ${item.title}` : `Show details for ${item.title}`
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
