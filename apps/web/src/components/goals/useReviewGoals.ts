"use client";

import { isoWeekDays, localDate } from "./goalDates";
import { useGoals } from "./useGoals";

/** Goals that were running in the reviewed week, scored up to its Sunday or today. */
export function useReviewGoals(apiBase: string, week: string) {
  const { monday, sunday } = isoWeekDays(week);
  const today = localDate();
  const { goals } = useGoals(apiBase, sunday < today ? sunday : today);
  return goals.filter(
    (goal) => goal.weeks.length > 0 && goal.startDate <= sunday && goal.endDate >= monday,
  );
}
