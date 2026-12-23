"use client";

import { useEffect, useMemo } from "react";
import { ActivityIcon, EmptyState, Skeleton, useToast } from "@super-os/ui";
import { toFriendlyApiError } from "../../lib/api/tasks";
import { AppShellHeader, type HeaderPageId } from "../layout/AppShellHeader";
import { GoalCard } from "../goals/GoalCard";
import { GoalLegend } from "../goals/GoalLegend";
import { useGoals } from "../goals/useGoals";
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
  const { tasks, loading, error, actTask, migrateTask } = useTasks(apiBase);

  const { goals } = useGoals(apiBase);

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

      {loading ? (
        <div className="tasks-stack" aria-busy="true">
          <Skeleton height={88} />
          <Skeleton height={180} />
        </div>
      ) : taskHealth.totalTasks === 0 ? (
        <EmptyState
          icon={<ActivityIcon size={24} />}
          title="No tasks yet"
          description="Task health, charts, and triage items will appear here once you add tasks."
        />
      ) : (
        <div className="tasks-stack">
          {goals.length > 0 ? <GoalLegend /> : null}
          {goals.map((goal) => (
            <GoalCard key={goal.id} apiBase={apiBase} goal={goal} />
          ))}
          <TaskHealthSection health={taskHealth} />
          <TaskTriageSection health={taskHealth} onAct={actTask} onMigrate={migrateTask} />
        </div>
      )}
    </main>
  );
}
