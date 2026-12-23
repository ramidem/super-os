"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useSyncExternalStore } from "react";
import { VALID_GTD_TABS, type GtdTab } from "./gtdFilters";

const LAST_TAB_KEY = "super-os.tasks.lastTab";
const LAST_PAGE_KEY = "super-os.tasks.lastPage";
const BOOTED_KEY = "super-os.tasks.booted";
export const TAB_EVENT = "super-os-tab-change";
const VALID_PAGES = new Set(["/tasks", "/goals", "/reviews", "/past-reviews"]);

function readQueryTab(): GtdTab | null {
  if (typeof window === "undefined") return null;
  const param = new URLSearchParams(window.location.search).get("tab") as GtdTab | null;
  return param && VALID_GTD_TABS.has(param) ? param : null;
}

function readSavedTab(): GtdTab {
  if (typeof window === "undefined") return "today";
  try {
    const saved = window.localStorage.getItem(LAST_TAB_KEY) as GtdTab | null;
    if (saved && VALID_GTD_TABS.has(saved)) return saved;
  } catch {
    return "today";
  }
  return "today";
}

function getTabSnapshot(): GtdTab {
  return readQueryTab() ?? readSavedTab();
}

function getServerTabSnapshot(): GtdTab {
  return "today";
}

function subscribeTab(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("popstate", callback);
  window.addEventListener(TAB_EVENT, callback);
  return () => {
    window.removeEventListener("popstate", callback);
    window.removeEventListener(TAB_EVENT, callback);
  };
}

export function saveLastTab(tab: GtdTab): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LAST_TAB_KEY, tab);
  } catch {
    return;
  }
}

export function saveLastPage(page: string): void {
  if (typeof window === "undefined" || !VALID_PAGES.has(page)) return;
  try {
    window.localStorage.setItem(LAST_PAGE_KEY, page);
    window.sessionStorage.setItem(BOOTED_KEY, "1");
  } catch {
    return;
  }
}

export function useRememberPage(page: "/goals" | "/reviews" | "/past-reviews"): void {
  useEffect(() => {
    saveLastPage(page);
  }, [page]);
}

export function usePersistedGtdTab(isBoardPage: boolean) {
  const router = useRouter();
  const pathname = usePathname();
  const tab = useSyncExternalStore(subscribeTab, getTabSnapshot, getServerTabSnapshot);

  useEffect(() => {
    const queryTab = readQueryTab();

    if (isBoardPage && typeof window !== "undefined") {
      let booted: boolean;
      try {
        booted = window.sessionStorage.getItem(BOOTED_KEY) === "1";
        window.sessionStorage.setItem(BOOTED_KEY, "1");
      } catch {
        booted = true;
      }

      if (!booted && !window.location.search) {
        try {
          const savedPage = window.localStorage.getItem(LAST_PAGE_KEY);
          if (savedPage && savedPage !== "/tasks" && VALID_PAGES.has(savedPage)) {
            router.replace(savedPage);
            return;
          }
        } catch {
          return;
        }
      }
    }

    if (queryTab) saveLastTab(queryTab);
    if (pathname && VALID_PAGES.has(pathname)) {
      saveLastPage(pathname);
    }
  }, [isBoardPage, pathname, router]);

  const setTab = useCallback(
    (nextTab: GtdTab) => {
      saveLastTab(nextTab);
      if (isBoardPage) {
        if (typeof window !== "undefined") {
          window.history.replaceState(null, "", `/tasks?tab=${nextTab}`);
          window.dispatchEvent(new Event(TAB_EVENT));
        }
      } else {
        saveLastPage("/tasks");
        router.push(`/tasks?tab=${nextTab}`);
      }
    },
    [isBoardPage, router],
  );

  return { tab, setTab };
}
