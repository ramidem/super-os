"use client";

import { useEffect, useMemo } from "react";
import { ActivityIcon, EmptyState, Reveal, Skeleton, useToast } from "@super-os/ui";
import { toFriendlyApiError } from "../../lib/api/tasks";
import { AppShellHeader, type HeaderPageId } from "../layout/AppShellHeader";
import { GoalsCard } from "../goals/GoalsCard";
import { useSettings } from "../settings/SettingsProvider";
import { useTasks } from "../tasks/useTasks";
import { TaskHealthSection } from "./TaskHealthSection";
import { computeTaskHealth } from "./taskMetricsUtils";
import { TaskTriageSection } from "./TaskTriageSection";

const DEFAULT_API_BASE = (
  process.env.NEXT_PUBLIC_API_URL ??
  process.env.NEXT_PUBLIC_API_LOCAL_URL ??
  ""
).replace(/\/$/, "");

export function ReportsView({ currentId = "reports" }: { currentId?: HeaderPageId }) {
  const { toast } = useToast();
  const { apiBaseUrl } = useSettings();
  const apiBase = (apiBaseUrl.trim() || DEFAULT_API_BASE).replace(/\/$/, "");
  const { tasks, loading, error } = useTasks(apiBase);

  useEffect(() => {
    if (!error) return;
    toast({
      tone: "danger",
      title: "Unable to load reports",
      description: toFriendlyApiError(new Error(error), "load reports"),
    });
  }, [error, toast]);

  const taskHealth = useMemo(() => computeTaskHealth(tasks), [tasks]);

  return (
    <main className="so-main">
      <AppShellHeader currentId={currentId} />

      <div className="tasks-stack" aria-busy={loading}>
        <Reveal>
          <GoalsCard apiBase={apiBase} />
        </Reveal>
        {loading ? (
          <Skeleton height={180} />
        ) : taskHealth.totalTasks === 0 ? (
          <EmptyState
            icon={<ActivityIcon size={24} />}
            title="No tasks yet"
            description="Task health, charts, and triage items will appear here once you add tasks."
          />
        ) : (
          <>
            <TaskTriageSection health={taskHealth} apiBase={apiBase} />
            <TaskHealthSection health={taskHealth} />
          </>
        )}
      </div>
    </main>
  );
}
