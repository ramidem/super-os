"use client";

import { BarRow, Disclosure } from "@super-os/ui";
import { GoalLegend } from "./GoalLegend";
import { barParts, countsLabel, percentOf, statesDetail, totalScore } from "./goalScoreView";
import { useReviewGoals } from "./useReviewGoals";

export function ReviewGoalScores({ apiBase, week }: { apiBase: string; week: string }) {
  const { goals, openGoal } = useReviewGoals(apiBase, week);
  if (goals.length === 0) return null;
  const overall = percentOf(totalScore(goals.map((goal) => goal.weeks.at(-1)!)));

  return (
    <Disclosure
      title="Goals"
      trailing={
        <span className="so-secondary goal-meta">
          Overall {overall === null ? "—" : `${overall}%`}
        </span>
      }
    >
      <div className="goal-scores so-bar-list">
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
              onSelect={() => openGoal(goal.id)}
            />
          );
        })}
      </div>
      <div className="goal-scores-footer">
        <GoalLegend />
      </div>
    </Disclosure>
  );
}
