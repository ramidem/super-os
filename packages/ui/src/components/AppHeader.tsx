'use client';

import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import { CheckIcon, ChevronDownIcon } from './Icons';

export interface AppHeaderItem {
  id: string;
  label: string;
  href: string;
  description?: string;
  icon?: React.ReactNode;
  separatorBefore?: boolean;
}

export interface AppHeaderProps {
  currentId: string;
  currentItem?: AppHeaderItem;
  items: AppHeaderItem[];
  center?: React.ReactNode;
  statusPill?: React.ReactNode;
  trailing?: React.ReactNode;
  themeToggle?: React.ReactNode;
  /** Optional custom link renderer (e.g. Next.js Link). */
  renderLink?: (
    item: AppHeaderItem,
    props: {
      className: string;
      'aria-current': 'page' | undefined;
      onClick: () => void;
      children: React.ReactNode;
    },
  ) => React.ReactNode;
}

export function AppHeader({
  currentId,
  currentItem,
  items,
  center,
  statusPill,
  trailing,
  themeToggle,
  renderLink,
}: AppHeaderProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  const current =
    currentItem ?? items.find((item) => item.id === currentId) ?? items[0];

  const closeOnly = useCallback(() => {
    setOpen(false);
  }, []);

  const close = useCallback((restoreFocus = false) => {
    setOpen(false);
    if (restoreFocus) {
      triggerRef.current?.focus();
    }
  }, []);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !rootRef.current?.contains(event.target)
      ) {
        close(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        close(true);
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [close, open]);

  const focusMenuItem = (index: number) => {
    const links = menuRef.current?.querySelectorAll<HTMLAnchorElement>('a[href]');
    if (!links || links.length === 0) return;
    const clamped = ((index % links.length) + links.length) % links.length;
    links[clamped].focus();
  };

  const handleTriggerKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (!open) setOpen(true);
      window.setTimeout(() => focusMenuItem(0), 0);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (!open) setOpen(true);
      window.setTimeout(() => focusMenuItem(items.length - 1), 0);
    }
  };

  const handleMenuKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const links = Array.from(
      menuRef.current?.querySelectorAll<HTMLAnchorElement>('a[href]') ?? [],
    );
    const activeIdx = links.indexOf(document.activeElement as HTMLAnchorElement);
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      focusMenuItem(activeIdx + 1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      focusMenuItem(activeIdx - 1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      focusMenuItem(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      focusMenuItem(links.length - 1);
    } else if (event.key === 'Tab') {
      close(false);
    }
  };

  return (
    <header className="so-app-header">
      <div className="so-app-switcher" ref={rootRef}>
        <button
          ref={triggerRef}
          type="button"
          className="so-app-trigger"
          aria-expanded={open}
          aria-controls={menuId}
          aria-haspopup="menu"
          onClick={() => setOpen((prev) => !prev)}
          onKeyDown={handleTriggerKeyDown}
        >
          {current?.icon ? (
            <span className="so-app-trigger-icon" aria-hidden="true">
              {current.icon}
            </span>
          ) : null}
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
            onKeyDown={handleMenuKeyDown}
          >
            {items.map((item) => {
              const isActive = item.id === current?.id;
              const content = (
                <>
                  {item.icon ? (
                    <span className="so-app-menu-icon" aria-hidden="true">
                      {item.icon}
                    </span>
                  ) : null}
                  <span className="so-app-menu-text">
                    <span className="so-app-menu-label">{item.label}</span>
                    {item.description ? (
                      <span className="so-app-menu-desc">{item.description}</span>
                    ) : null}
                  </span>
                  {isActive ? (
                    <span className="so-app-menu-check" aria-hidden="true">
                      <CheckIcon size={15} />
                    </span>
                  ) : null}
                </>
              );

              const linkProps = {
                className: `so-app-menu-item${isActive ? ' is-active' : ''}`,
                'aria-current': isActive ? ('page' as const) : undefined,
                onClick: closeOnly,
                children: content,
              };

              if (renderLink) {
                return (
                  <React.Fragment key={item.id}>
                    {item.separatorBefore ? (
                      <div className="so-app-menu-divider" role="separator" />
                    ) : null}
                    {renderLink(item, linkProps)}
                  </React.Fragment>
                );
              }

              return (
                <React.Fragment key={item.id}>
                  {item.separatorBefore ? (
                    <div className="so-app-menu-divider" role="separator" />
                  ) : null}
                  <a href={item.href} role="menuitem" {...linkProps} />
                </React.Fragment>
              );
            })}
          </div>
        ) : null}
      </div>

      {center || statusPill || trailing ? (
        <div className="so-app-header-sub">
          {center ? (
            <div className="so-app-header-center">{center}</div>
          ) : null}

          {statusPill ? (
            <span className="so-app-status-pill">{statusPill}</span>
          ) : null}

          {trailing ? (
            <div className="so-app-header-trailing">{trailing}</div>
          ) : null}
        </div>
      ) : null}

      {themeToggle ? (
        <div className="so-app-header-toggle">{themeToggle}</div>
      ) : null}
    </header>
  );
}
