"use client";

import { Button } from "@super-os/ui";
import { shortDate } from "../goals/goalDates";
import { useTaskGoals } from "./useTaskGoals";

export function TaskGoalNote({
  due,
  tagsRaw,
  onUse,
}: {
  due: string;
  tagsRaw: string;
  onUse: (due: string) => void;
}) {
  const { matches } = useTaskGoals(tagsRaw);
  const late = due ? matches.find((g) => g.endDate < due) : undefined;

  return (
    <div role="status">
      {late ? (
        <div className="tasks-inspector-subrow tasks-goal-note tasks-goal-late">
          <span>
            Due after {late.title} ends ({shortDate(late.endDate)})
          </span>
          <Button type="button" variant="soft" onClick={() => onUse(late.endDate)}>
            Use end date
          </Button>
        </div>
      ) : matches.length ? (
        <div className="tasks-inspector-subrow tasks-goal-note">
          <span>
            Counts toward{" "}
            {matches.map((g) => `${g.title} (ends ${shortDate(g.endDate)})`).join(", ")}
          </span>
        </div>
      ) : null}
    </div>
  );
}
