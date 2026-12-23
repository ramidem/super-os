import type { GoalReport } from "@super-os/contracts";
import { useId, useState } from "react";
import { totalScore } from "./goalScoreView";

export function useGoalCard(goal: GoalReport) {
  const weeksId = useId();
  // Stays set after closing so the sheet can animate out.
  const [selected, setSelected] = useState<{ week: number; open: boolean }>();

  return {
    total: totalScore(goal.weeks),
    weeksId,
    selected,
    openWeek: (week: number) => setSelected({ week, open: true }),
    closeWeek: () => setSelected((current) => current && { ...current, open: false }),
  };
}
