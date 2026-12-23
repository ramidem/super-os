"use client";

import React, { createContext, useContext } from "react";
import { ToastCard, type ToastInput, type ToastItem, type ToastTone } from "./ToastCard";
import { useToastStack } from "./useToastStack";

export type { ToastInput, ToastItem, ToastTone };

interface ToastContextValue {
  toast: (input: ToastInput) => string;
  dismiss: (id: string) => void;
  clear: () => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const {
    items,
    offsets,
    stackHeight,
    stackExpanded,
    liveRef,
    stackRef,
    setStackHovered,
    setStackFocused,
    handleHeight,
    registerCloseRef,
    dismiss,
    clear,
    toast,
  } = useToastStack();

  return (
    <ToastContext.Provider value={{ toast, dismiss, clear }}>
      {children}
      <div ref={liveRef} className="so-visually-hidden" aria-live="polite" aria-atomic="true" />
      <div
        ref={stackRef}
        {...({ popover: "manual" } as React.HTMLAttributes<HTMLDivElement>)}
        className="so-toast-stack"
        style={{ height: items.length > 0 ? `${stackHeight}px` : undefined }}
        data-open={items.length > 0 ? "true" : "false"}
        data-expanded={stackExpanded ? "true" : "false"}
        role="region"
        aria-label="Notifications"
        onMouseEnter={() => setStackHovered(true)}
        onMouseLeave={() => setStackHovered(false)}
        onFocus={() => setStackFocused(true)}
        onBlur={(event) => {
          if (
            event.relatedTarget instanceof Node &&
            stackRef.current?.contains(event.relatedTarget)
          ) {
            return;
          }
          setStackFocused(false);
        }}
      >
        {items.map((item, idx) => {
          const stackIndex = items.length - 1 - idx;
          return (
            <ToastCard
              key={item.id}
              item={item}
              stackIndex={stackIndex}
              offsetPx={offsets[idx] ?? 0}
              stackExpanded={stackExpanded}
              onHeight={handleHeight}
              onDismiss={dismiss}
              registerCloseRef={registerCloseRef}
            />
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within a ToastProvider.");
  }
  return ctx;
}
