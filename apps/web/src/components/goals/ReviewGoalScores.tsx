"use client";

import { GOAL_TARGET_PERCENT } from "@super-os/contracts";
import { BarRow, Card } from "@super-os/ui";
import { GoalLegend } from "./GoalLegend";
import { barParts, countsLabel, percentOf, statesDetail } from "./goalScoreView";
import { useReviewGoals } from "./useReviewGoals";

export function ReviewGoalScores({ apiBase, week }: { apiBase: string; week: string }) {
  const goals = useReviewGoals(apiBase, week);
  if (goals.length === 0) return null;

  return (
    <Card>
      <h2 className="so-heading-section" style={{ marginTop: 0 }}>
        Goals <span className="so-secondary">· target {GOAL_TARGET_PERCENT}%</span>
      </h2>
      <GoalLegend />
      <div className="so-bar-list">
        {goals.map((goal) => {
          const score = goal.weeks.at(-1)!;
          const percent = percentOf(score);
          return (
            <BarRow
              key={goal.id}
              label={goal.title}
              valueLabel={percent === null ? "—" : `${percent}% (${countsLabel(score)})`}
              detail={statesDetail(score)}
              percent={percent ?? 0}
              segments={barParts(score)}
            />
          );
        })}
      </div>
    </Card>
  );
}
