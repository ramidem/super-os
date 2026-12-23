import Link from "next/link";
import type { GoalReport } from "@super-os/contracts";
import { Card } from "@super-os/ui";
import { GoalRing } from "./GoalRing";
import { grade, totalScore } from "./goalScoreView";

export function GoalsSummaryCard({ goals }: { goals: GoalReport[] }) {
  return (
    <Card>
      <div className="goal-card goal-summary">
        <h2 className="so-heading-section" style={{ margin: 0 }}>
          Goals
        </h2>
        {goals.map((goal) => {
          const total = totalScore(goal.weeks);
          return (
            <div key={goal.id} className="goal-head">
              <GoalRing score={total} week={goal.weeks.at(-1)} />
              <div className="goal-head-title">
                <Link href={`/goals#goal-${goal.id}`} className="reports-link">
                  {goal.title}
                </Link>
                <span className="so-secondary goal-meta">
                  {grade(total).label} · {total.done} of {total.planned} done
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
