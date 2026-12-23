"use client";

import React from "react";
import type { AppHeaderItem, AppHeaderProps } from "./AppHeader";
import { CheckIcon, ChevronDownIcon } from "./Icons";
import { useAppSwitcherMenu } from "./useAppSwitcherMenu";

export function AppSwitcher({
  current,
  items,
  renderLink,
}: {
  current?: AppHeaderItem;
  items: AppHeaderItem[];
  renderLink?: AppHeaderProps["renderLink"];
}) {
  const { open, setOpen, rootRef, triggerRef, menuRef, menuId, onTriggerKeyDown, onMenuKeyDown } =
    useAppSwitcherMenu(items.length);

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
        {current?.icon ? (
          <span className="so-app-trigger-icon" aria-hidden="true">
            {current.icon}
          </span>
        ) : null}
        <span>{current?.label ?? "Super OS"}</span>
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
            const props = {
              className: `so-app-menu-item${isActive ? " is-active" : ""}`,
              "aria-current": isActive ? ("page" as const) : undefined,
              onClick: () => setOpen(false),
              children,
            };
            return (
              <React.Fragment key={item.id}>
                {item.separatorBefore ? (
                  <div className="so-app-menu-divider" role="separator" />
                ) : null}
                {renderLink ? (
                  renderLink(item, props)
                ) : (
                  <a href={item.href} role="menuitem" {...props} />
                )}
              </React.Fragment>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
