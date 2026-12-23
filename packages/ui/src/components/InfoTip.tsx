'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import { InfoIcon } from './Icons';

export interface InfoTipProps {
  text: string;
  label?: string;
  corner?: boolean;
}

export function InfoTip({
  text,
  label = 'More info',
  corner = false,
}: InfoTipProps) {
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<{ top: number; left: number }>({
    top: 0,
    left: 12,
  });
  const btnRef = useRef<HTMLButtonElement>(null);
  const popRef = useRef<HTMLDivElement>(null);
  const tipId = useId();

  useEffect(() => {
    if (!open) return;

    const updatePosition = () => {
      const btn = btnRef.current;
      if (!btn) return;
      const rect = btn.getBoundingClientRect();
      const popWidth = Math.min(256, window.innerWidth - 24);
      const left = Math.max(
        12,
        Math.min(rect.right - popWidth, window.innerWidth - popWidth - 12),
      );
      const spaceBelow = window.innerHeight - rect.bottom;
      const top =
        spaceBelow < 110 && rect.top > 110 ? rect.top - 8 : rect.bottom + 6;
      setCoords({ top, left });
    };

    updatePosition();

    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (btnRef.current?.contains(target) || popRef.current?.contains(target)) {
        return;
      }
      setOpen(false);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };

    const onClose = () => setOpen(false);

    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    window.addEventListener('scroll', onClose, true);
    window.addEventListener('resize', updatePosition);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('scroll', onClose, true);
      window.removeEventListener('resize', updatePosition);
    };
  }, [open]);

  return (
    <span className={`so-info-wrap ${corner ? 'is-corner' : ''}`.trim()}>
      <button
        ref={btnRef}
        type="button"
        className="so-info-btn"
        aria-label={label}
        aria-expanded={open}
        aria-controls={open ? tipId : undefined}
        title={text}
        onClick={() => setOpen((v) => !v)}
      >
        <InfoIcon size={14} />
      </button>
      {open && (
        <div
          ref={popRef}
          id={tipId}
          role="tooltip"
          className="so-info-popover"
          style={{ top: coords.top, left: coords.left }}
        >
          {text}
        </div>
      )}
    </span>
  );
}
