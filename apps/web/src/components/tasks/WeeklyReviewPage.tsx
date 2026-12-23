"use client";

import { Skeleton } from "@super-os/ui";
import { AppShellHeader } from "../layout/AppShellHeader";
import { useSettings } from "../settings/SettingsProvider";
import { getCurrentIsoWeek } from "./gtdFilters";
import { useRememberPage } from "./useTabNavigation";
import { useTaskBoardActions } from "./useTaskBoardActions";
import { WeeklyReviewPanel } from "./WeeklyReviewPanel";

const DEFAULT_API_BASE = (
  process.env.NEXT_PUBLIC_API_URL ??
  process.env.NEXT_PUBLIC_API_LOCAL_URL ??
  ""
).replace(/\/$/, "");

export function WeeklyReviewPage({ week }: { week?: string }) {
  const { apiBaseUrl } = useSettings();
  const apiBase = (apiBaseUrl.trim() || DEFAULT_API_BASE).replace(/\/$/, "");
  const { tasks, loading, onDone, onMigrate, onSchedule, onDrop, onReopen } =
    useTaskBoardActions(apiBase);
  const targetWeek = week || getCurrentIsoWeek();
  useRememberPage("/reviews");

  return (
    <main className="so-main">
      <AppShellHeader currentId="tasks" statusPill={targetWeek} />

      {loading ? (
        <div className="tasks-stack" aria-busy="true">
          <Skeleton height={64} />
          <Skeleton height={64} />
        </div>
      ) : (
        <WeeklyReviewPanel
          week={targetWeek}
          tasks={tasks}
          onDone={onDone}
          onMigrate={onMigrate}
          onSchedule={onSchedule}
          onDrop={onDrop}
          onReopen={onReopen}
        />
      )}
    </main>
  );
}
