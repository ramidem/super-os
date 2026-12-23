'use client';

import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import type { AppHeaderItem, AppHeaderProps } from './AppHeader';
import { CheckIcon, ChevronDownIcon } from './Icons';

export function AppSwitcher({
  current,
  items,
  renderLink,
}: {
  current?: AppHeaderItem;
  items: AppHeaderItem[];
  renderLink?: AppHeaderProps['renderLink'];
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  const close = useCallback((restoreFocus = false) => {
    setOpen(false);
    if (restoreFocus) triggerRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (e.target instanceof Node && !rootRef.current?.contains(e.target)) close(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        close(true);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [close, open]);

  const focusItem = (index: number) => {
    const links = menuRef.current?.querySelectorAll<HTMLAnchorElement>('a[href]');
    if (!links || links.length === 0) return;
    links[((index % links.length) + links.length) % links.length].focus();
  };

  const onTriggerKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) setOpen(true);
      const target = e.key === 'ArrowDown' ? 0 : items.length - 1;
      window.setTimeout(() => focusItem(target), 0);
    }
  };

  const onMenuKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const links = Array.from(menuRef.current?.querySelectorAll<HTMLAnchorElement>('a[href]') ?? []);
    const active = links.indexOf(document.activeElement as HTMLAnchorElement);
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      focusItem(active + 1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      focusItem(active - 1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      focusItem(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      focusItem(links.length - 1);
    } else if (e.key === 'Tab') {
      close(false);
    }
  };

  return (
    <div className="so-app-switcher" ref={rootRef}>
      <button
        ref={triggerRef}
        type="button"
        className="so-app-trigger"
        aria-expanded={open}
        aria-controls={menuId}
        aria-haspopup="menu"
        onClick={() => setOpen((prev) => !prev)}
        onKeyDown={onTriggerKeyDown}
      >
        {current?.icon ? <span className="so-app-trigger-icon" aria-hidden="true">{current.icon}</span> : null}
        <span>{current?.label ?? 'Super OS'}</span>
        <ChevronDownIcon size={17} />
      </button>

      {open ? (
        <div
          ref={menuRef}
          id={menuId}
          className="so-app-menu"
          role="menu"
          aria-label="Switch Super OS app"
          onKeyDown={onMenuKeyDown}
        >
          {items.map((item) => {
            const isActive = item.id === current?.id;
            const children = (
              <>
                {item.icon ? <span className="so-app-menu-icon" aria-hidden="true">{item.icon}</span> : null}
                <span className="so-app-menu-text">
                  <span className="so-app-menu-label">{item.label}</span>
                  {item.description ? <span className="so-app-menu-desc">{item.description}</span> : null}
                </span>
                {isActive ? <span className="so-app-menu-check" aria-hidden="true"><CheckIcon size={15} /></span> : null}
              </>
            );
            const props = {
              className: `so-app-menu-item${isActive ? ' is-active' : ''}`,
              'aria-current': isActive ? ('page' as const) : undefined,
              onClick: () => setOpen(false),
              children,
            };
            return (
              <React.Fragment key={item.id}>
                {item.separatorBefore ? <div className="so-app-menu-divider" role="separator" /> : null}
                {renderLink ? renderLink(item, props) : <a href={item.href} role="menuitem" {...props} />}
              </React.Fragment>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
