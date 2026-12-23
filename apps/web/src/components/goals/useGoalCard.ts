import type { GoalReport } from "@super-os/contracts";
import { useId, useState } from "react";
import { totalScore } from "./goalScoreView";

export function useGoalCard(goal: GoalReport) {
  const weeksId = useId();
  const [showWeeks, setShowWeeks] = useState(true);
  // Stays set after closing so the sheet can animate out.
  const [selected, setSelected] = useState<{ week: number; open: boolean }>();

  return {
    score: goal.weeks.at(-1),
    total: totalScore(goal.weeks),
    weeksId,
    showWeeks,
    toggleWeeks: () => setShowWeeks((shown) => !shown),
    selected,
    openWeek: (week: number) => setSelected({ week, open: true }),
    closeWeek: () => setSelected((current) => current && { ...current, open: false }),
  };
}
