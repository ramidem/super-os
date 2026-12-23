"use client";

import React, { useEffect, useId, useRef } from "react";
import { Button } from "./Button";

export interface SheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  hideClose?: boolean;
}

export function Sheet({ open, onClose, title, children, footer, hideClose = false }: SheetProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.removeAttribute("data-closing");
      dialog.showModal();
      return;
    }

    if (!open && dialog.open) {
      // Top-layer exit fallback for browsers without overlay + discrete display transitions.
      const supportsNativeExit =
        typeof window !== "undefined" &&
        window.CSS?.supports?.("overlay", "auto") &&
        window.CSS?.supports?.("transition-behavior", "allow-discrete");

      if (supportsNativeExit) {
        dialog.close();
        return;
      }

      dialog.setAttribute("data-closing", "");
      const animations = dialog.getAnimations({ subtree: true });
      const finish = () => {
        if (!dialog.hasAttribute("data-closing")) return;
        dialog.removeAttribute("data-closing");
        dialog.close();
      };
      if (animations.length === 0) {
        finish();
      } else {
        Promise.race([
          Promise.allSettled(animations.map((a) => a.finished)),
          new Promise((r) => setTimeout(r, 400)),
        ]).then(finish);
      }
    }
  }, [open]);

  const handleClick = (event: React.MouseEvent<HTMLDialogElement>) => {
    const dialog = ref.current;
    if (!dialog) return;
    // Fallback light-dismiss for browsers without <dialog closedby> support (e.g. Safari).
    if ("closedBy" in HTMLDialogElement.prototype) return;
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    const isInside =
      rect.top <= event.clientY &&
      event.clientY <= rect.top + rect.height &&
      rect.left <= event.clientX &&
      event.clientX <= rect.left + rect.width;
    if (!isInside) onClose();
  };

  return (
    <dialog
      ref={ref}
      className="so-dialog"
      aria-labelledby={titleId}
      {...({ closedby: "any" } as Record<string, string>)}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={handleClick}
    >
      <div className="so-dialog-header">
        <h3 id={titleId} className="so-dialog-title">
          {title}
        </h3>
        {!hideClose ? (
          <Button variant="soft" onClick={onClose} aria-label="Close modal">
            Done
          </Button>
        ) : null}
      </div>
      <div className="so-dialog-body">{children}</div>
      {footer && <div className="so-dialog-footer">{footer}</div>}
    </dialog>
  );
}
