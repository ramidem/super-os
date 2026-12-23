import { BarRow } from "@super-os/ui";
import { barParts, statesDetail, totalScore } from "./goalScoreView";
import type { ScoredGoal } from "./goalsAdvice";

export function GoalsCardRows({ goals }: { goals: ScoredGoal[] }) {
  return (
    <div className="so-bar-list goal-summary-list">
      {goals.map((goal) => {
        const score = totalScore(goal.weeks);
        return (
          <BarRow
            key={goal.id}
            label={goal.title}
            valueLabel={
              <>
                {goal.percent === null ? "—" : `${goal.percent}%`}
                <span className="so-secondary goal-meta">
                  Week {goal.currentWeek}/{goal.totalWeeks}
                </span>
              </>
            }
            detail={statesDetail(score)}
            percent={goal.percent ?? 0}
            segments={barParts(score)}
          />
        );
      })}
    </div>
  );
}
