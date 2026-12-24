"use client";

import { localDate } from "../goals/goalDates";
import { useGoals } from "../goals/useGoals";
import { useSettings } from "../settings/SettingsProvider";

const DEFAULT_API_BASE = (
  process.env.NEXT_PUBLIC_API_URL ??
  process.env.NEXT_PUBLIC_API_LOCAL_URL ??
  ""
).replace(/\/$/, "");

const DAY_MS = 86_400_000;

/** Unfinished goals a task's tags belong to, soonest ending first. */
export function useTaskGoals(tagsRaw: string, added?: string, repeats = false) {
  const { apiBaseUrl } = useSettings();
  const { goals } = useGoals((apiBaseUrl.trim() || DEFAULT_API_BASE).replace(/\/$/, ""));
  const tags = tagsRaw.split(",").map((tag) => tag.trim().toLowerCase());
  const today = localDate();
  const matches = goals
    .filter((g) => g.endDate >= today && g.tags.some((t) => tags.includes(t)))
    .sort((a, b) => a.endDate.localeCompare(b.endDate));

  // Last day of the first goal week that counts the task: one starting on or after it was
  // added (repeats count at once). The soonest across goals.
  const addedDay = added ? new Date(added).toLocaleDateString("en-CA") : today;
  const [dueDefault = ""] = matches
    .map((g) => {
      const start = Date.parse(g.startDate);
      const weeksTo = (day: string) => (Date.parse(day) - start) / (7 * DAY_MS);
      const week = Math.max(
        0,
        Math.floor(weeksTo(today)),
        repeats ? 0 : Math.ceil(weeksTo(addedDay)),
      );
      const end = new Date(start + (week * 7 + 6) * DAY_MS).toISOString().slice(0, 10);
      return end < g.endDate ? end : g.endDate;
    })
    .sort();

  return { matches, dueDefault };
}
