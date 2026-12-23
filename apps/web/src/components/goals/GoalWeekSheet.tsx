"use client";

import type { GoalReport, GoalTaskState } from "@super-os/contracts";
import { ReviewTriageSheet } from "../tasks/ReviewTriageSheet";
import { useTaskBoardActions } from "../tasks/useTaskBoardActions";
import { weekRange } from "./goalDates";

const ORDER: GoalTaskState[] = ["done", "migrated", "dropped", "open"];

export function GoalWeekSheet({
  apiBase,
  goal,
  week,
  open,
  onClose,
}: {
  apiBase: string;
  goal: GoalReport;
  week: number;
  open: boolean;
  onClose: () => void;
}) {
  const board = useTaskBoardActions(apiBase);
  const listed = [...(goal.weeks.find((w) => w.week === week)?.tasks ?? [])]
    .sort((a, b) => ORDER.indexOf(a.state) - ORDER.indexOf(b.state))
    .flatMap(({ id }) => board.tasks.filter((task) => task.id === id));

  return (
    <ReviewTriageSheet
      open={open}
      onClose={onClose}
      title={`Week ${week} · ${weekRange(goal.startDate, goal.endDate, week)}`}
      tasks={listed}
      apiBase={apiBase}
      board={board}
      emptyTitle="No tasks"
      emptyText="Nothing tagged for this week."
    />
  );
}
