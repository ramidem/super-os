'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  ToastCard,
  type ToastInput,
  type ToastItem,
  type ToastTone,
} from './ToastCard';

export type { ToastInput, ToastItem, ToastTone };

interface ToastContextValue {
  toast: (input: ToastInput) => string;
  dismiss: (id: string) => void;
  clear: () => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

function announceMessage(
  liveRef: React.RefObject<HTMLDivElement | null>,
  text: string,
) {
  const doc = document as Document & {
    ariaNotify?: (message: string, options?: { priority?: 'normal' | 'high' }) => void;
  };
  if (typeof doc.ariaNotify === 'function') {
    doc.ariaNotify(text);
    return;
  }
  const el = liveRef.current;
  if (!el) return;
  el.textContent = '';
  window.setTimeout(() => {
    el.textContent = text;
  }, 30);
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const [heights, setHeights] = useState<Record<string, number>>({});
  const [stackHovered, setStackHovered] = useState(false);
  const [stackFocused, setStackFocused] = useState(false);
  const liveRef = useRef<HTMLDivElement>(null);
  const stackRef = useRef<HTMLDivElement>(null);
  const closeRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const counterRef = useRef(0);
  const lastFocusRef = useRef<HTMLElement | null>(null);

  const stackExpanded = items.length > 0 && (stackHovered || stackFocused);

  const handleHeight = useCallback((id: string, height: number) => {
    setHeights((prev) => (prev[id] === height ? prev : { ...prev, [id]: height }));
  }, []);

  useEffect(() => {
    const el = stackRef.current;
    if (!el) return;
    try {
      if (items.length > 0) {
        if (typeof el.showPopover === 'function' && !el.matches(':popover-open')) {
          el.showPopover();
        }
      } else if (typeof el.hidePopover === 'function' && el.matches(':popover-open')) {
        el.hidePopover();
      }
    } catch {
      // Fallback positioning handles browsers without Popover API support.
    }
  }, [items.length]);

  const registerCloseRef = useCallback(
    (id: string, node: HTMLButtonElement | null) => {
      if (node) closeRefs.current.set(id, node);
      else closeRefs.current.delete(id);
    },
    [],
  );

  const dismiss = useCallback((id: string, fromUser = false) => {
    setItems((prev) => {
      const idx = prev.findIndex((t) => t.id === id);
      if (idx === -1) return prev;
      const next = prev.filter((t) => t.id !== id);

      if (fromUser) {
        window.setTimeout(() => {
          const fallback = next[Math.min(idx, next.length - 1)];
          if (fallback) {
            closeRefs.current.get(fallback.id)?.focus();
          } else if (
            lastFocusRef.current &&
            document.contains(lastFocusRef.current)
          ) {
            lastFocusRef.current.focus();
          }
        }, 0);
      }
      return next;
    });
    setHeights((prev) => {
      if (!(id in prev)) return prev;
      const next = { ...prev };
      delete next[id];
      return next;
    });
  }, []);

  const clear = useCallback(() => {
    setItems([]);
    setHeights({});
    setStackHovered(false);
    setStackFocused(false);
  }, []);

  const toast = useCallback((input: ToastInput) => {
    const tone: ToastTone = input.tone ?? 'info';
    const duration =
      input.duration !== undefined ? input.duration : tone === 'danger' ? 0 : 5000;
    counterRef.current += 1;
    const id = String(counterRef.current);

    if (
      typeof document !== 'undefined' &&
      document.activeElement instanceof HTMLElement &&
      !document.activeElement.closest('.so-toast-stack')
    ) {
      lastFocusRef.current = document.activeElement;
    }

    const nextItem: ToastItem = {
      id,
      tone,
      title: input.title,
      description: input.description,
      duration,
    };

    setItems((prev) => [...prev.slice(-4), nextItem]);

    if (typeof document !== 'undefined') {
      const message = input.description
        ? `${input.title}. ${input.description}`
        : input.title;
      announceMessage(liveRef, message);
    }

    return id;
  }, []);

  // Compute cumulative vertical offsets from newest (bottom, index 0) upward.
  const GAP = 8;
  const DEFAULT_HEIGHT = 48;
  const offsets: number[] = [];
  let running = 0;
  for (let i = items.length - 1; i >= 0; i -= 1) {
    offsets[i] = running;
    running += (heights[items[i].id] ?? DEFAULT_HEIGHT) + GAP;
  }
  const frontHeight = items.length > 0 ? (heights[items[items.length - 1].id] ?? DEFAULT_HEIGHT) : 0;
  const peekExtra = Math.min(Math.max(items.length - 1, 0), 2) * 10;
  const stackHeight = stackExpanded ? Math.max(running - GAP, frontHeight) : frontHeight + peekExtra;

  return (
    <ToastContext.Provider value={{ toast, dismiss, clear }}>
      {children}
      <div
        ref={liveRef}
        className="so-visually-hidden"
        aria-live="polite"
        aria-atomic="true"
      />
      <div
        ref={stackRef}
        {...({ popover: 'manual' } as React.HTMLAttributes<HTMLDivElement>)}
        className="so-toast-stack"
        style={{ height: items.length > 0 ? `${stackHeight}px` : undefined }}
        data-open={items.length > 0 ? 'true' : 'false'}
        data-expanded={stackExpanded ? 'true' : 'false'}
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
    throw new Error('useToast must be used within a ToastProvider.');
  }
  return ctx;
}
