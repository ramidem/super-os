"use client";

import { Button } from "@super-os/ui";
import { localDate, shortDate } from "../goals/goalDates";
import { useGoals } from "../goals/useGoals";
import { useSettings } from "../settings/SettingsProvider";

const DEFAULT_API_BASE = (
  process.env.NEXT_PUBLIC_API_URL ??
  process.env.NEXT_PUBLIC_API_LOCAL_URL ??
  ""
).replace(/\/$/, "");

export function TaskGoalNote({
  due,
  tagsRaw,
  onUse,
}: {
  due: string;
  tagsRaw: string;
  onUse: (due: string) => void;
}) {
  const { apiBaseUrl } = useSettings();
  const { goals } = useGoals((apiBaseUrl.trim() || DEFAULT_API_BASE).replace(/\/$/, ""));
  const tags = tagsRaw.split(",").map((tag) => tag.trim().toLowerCase());
  const today = localDate();
  const matches = goals
    .filter((g) => g.endDate >= today && g.tags.some((t) => tags.includes(t)))
    .sort((a, b) => a.endDate.localeCompare(b.endDate));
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
