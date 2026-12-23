"use client";

import { Alert, Button, EmptyState, PlusIcon, Skeleton, SparklesIcon } from "@super-os/ui";
import { toFriendlyApiError } from "../../lib/api/tasks";
import { AppShellHeader } from "../layout/AppShellHeader";
import { GoalCard } from "./GoalCard";
import { GoalLegend } from "./GoalLegend";
import { GoalSheet } from "./GoalSheet";
import { useGoalsView } from "./useGoalsView";
import { useOpenGoal } from "./useOpenGoal";
import { useRingHint } from "./useRingHint";

export function GoalsView() {
  const view = useGoalsView();
  const ready = !view.loading && view.goals.length > 0;
  const { openId, linkedId, toggle } = useOpenGoal(ready);
  useRingHint(ready);

  return (
    <main className="so-main">
      <AppShellHeader
        currentId="tasks"
        statusPill={`${view.activeCount} active`}
        trailing={
          <Button
            variant="accent"
            onClick={() => view.openSheet()}
            aria-label="New goal"
            title="New goal"
          >
            <PlusIcon size={15} />
            Goal
          </Button>
        }
      />

      {view.loading ? (
        <div className="tasks-stack" aria-busy="true">
          <Skeleton height={120} />
        </div>
      ) : view.error ? (
        <Alert tone="danger" role="alert">
          {toFriendlyApiError(view.error, "load goals")}
        </Alert>
      ) : view.goals.length === 0 ? (
        <EmptyState
          icon={<SparklesIcon size={24} />}
          title="No goals yet"
          description="Name a goal and a #tag. Tasks with that tag are scored every week."
        />
      ) : (
        <div className="tasks-stack">
          <GoalLegend />
          {view.goals.map((goal) => (
            <GoalCard
              key={goal.id}
              apiBase={view.apiBase}
              goal={goal}
              expanded={openId === goal.id}
              linked={linkedId === goal.id}
              onToggle={() => toggle(goal.id)}
              onEdit={() => view.openSheet(goal)}
              onDelete={() => view.handleDelete(goal.id, goal.title)}
            />
          ))}
        </div>
      )}

      <GoalSheet
        key={view.formKey}
        goal={view.editing}
        runningCount={view.runningCount}
        open={view.sheetOpen}
        onClose={view.closeSheet}
        onSave={view.saveGoal}
      />
    </main>
  );
}
