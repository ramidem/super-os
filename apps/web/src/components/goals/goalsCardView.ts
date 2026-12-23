import type { GoalReport } from "@super-os/contracts";
import { adviceFor, type ScoredGoal } from "./goalsAdvice";
import { percentOf, totalScore } from "./goalScoreView";

export const isActive = (goal: { startDate: string; endDate: string }, today: string) =>
  goal.startDate <= today && today <= goal.endDate;

export function goalsCardView(goals: GoalReport[], today: string) {
  const scored: ScoredGoal[] = goals
    .map((goal) => ({ ...goal, percent: percentOf(totalScore(goal.weeks)) }))
    .sort(
      (a, b) =>
        (a.percent ?? Infinity) - (b.percent ?? Infinity) || a.endDate.localeCompare(b.endDate),
    );
  const active = scored.filter((goal) => isActive(goal, today));
  const overall = totalScore(active.flatMap((goal) => goal.weeks));
  const percent = percentOf(overall);

  return {
    overall,
    lastWeekPercent: percentOf(totalScore(active.flatMap((goal) => goal.weeks.slice(0, -1)))),
    advice: adviceFor({
      today,
      total: goals.length,
      active,
      upcoming: scored.filter((goal) => goal.startDate > today),
      ended: scored.filter((goal) => goal.endDate < today),
      percent,
    }),
    rows: active.slice(0, 3),
  };
}
