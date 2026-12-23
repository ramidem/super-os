"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AppHeader, createSuperOsHeaderItems } from "@super-os/ui";
import type { AppId } from "../settings/SettingsProvider";
import { saveLastPage } from "../tasks/useTabNavigation";
import { ThemeToggle } from "./ThemeToggle";

export type HeaderPageId = AppId | "os" | "tasks" | "settings" | "reports";

export const SUPER_OS_DROPDOWN_APPS = createSuperOsHeaderItems();

export function AppShellHeader({
  currentId,
  statusPill,
  trailing,
}: {
  currentId: HeaderPageId;
  statusPill?: React.ReactNode;
  trailing?: React.ReactNode;
}) {
  const pathname = usePathname();
  const isTasks = currentId === "tasks";
  const isReviews =
    (pathname?.startsWith("/reviews") || pathname?.startsWith("/past-reviews")) ?? false;
  const isCollections = pathname?.startsWith("/collections") ?? false;

  return (
    <AppHeader
      currentId={currentId}
      items={SUPER_OS_DROPDOWN_APPS}
      center={
        isTasks ? (
          <nav aria-label="Tasks sections" style={{ display: "inline-flex", gap: "0.25rem" }}>
            <Link
              href="/tasks"
              className="so-header-link"
              aria-current={!isReviews && !isCollections ? "page" : undefined}
              onClick={() => saveLastPage("/tasks")}
            >
              Tasks
            </Link>
            <Link
              href="/reviews"
              className="so-header-link"
              aria-current={isReviews ? "page" : undefined}
              onClick={() => saveLastPage("/reviews")}
            >
              Reviews
            </Link>
            <Link
              href="/collections"
              className="so-header-link"
              aria-current={isCollections ? "page" : undefined}
              onClick={() => saveLastPage("/collections")}
            >
              Collections
            </Link>
          </nav>
        ) : undefined
      }
      statusPill={statusPill}
      trailing={trailing}
      themeToggle={<ThemeToggle />}
      renderLink={(item, props) =>
        item.href.startsWith("http") ? (
          <a href={item.href} role="menuitem" {...props} />
        ) : (
          <Link href={item.href} role="menuitem" {...props} />
        )
      }
    />
  );
}
