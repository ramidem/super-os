import type {
  EntryEntity,
  GoalEntity,
  GoalReport,
  GoalTaskState,
  GoalWeekScore,
} from "@super-os/contracts";

const DAY_MS = 86_400_000;

const dayNumber = (day: string) => Math.floor(Date.parse(`${day.slice(0, 10)}T00:00:00Z`) / DAY_MS);

// `migratedFrom` may hold a folder name rather than a date.
const dueDay = (value: string | null | undefined, fallback: string | null | undefined) => {
  const day = value && /^\d{4}-\d{2}-\d{2}/.test(value) ? value : fallback;
  return day ? dayNumber(day) : null;
};

/** `offset` is `Date.getTimezoneOffset()` of the viewer, in minutes. */
const localDayNumber = (timestamp: string, offset: number) =>
  Math.floor((Date.parse(timestamp) - offset * 60_000) / DAY_MS);

/**
 * A week's plan is what was due by its end and still unfinished when it began,
 * plus anything finished during it. No weekly setup needed.
 */
export function scoreGoal(
  goal: GoalEntity,
  entries: EntryEntity[],
  today: string,
  offset = 0,
): GoalReport {
  const start = dayNumber(goal.startDate);
  const totalWeeks = Math.ceil((dayNumber(goal.endDate) - start + 1) / 7);
  const elapsed = Math.floor((dayNumber(today) - start) / 7) + 1;
  const currentWeek = Math.max(0, Math.min(totalWeeks, elapsed));

  const tasks = entries.flatMap((entry) => {
    if (entry.type !== "task") return [];
    if (!entry.tags?.some((tag) => goal.tags.includes(tag.toLowerCase()))) return [];
    return [
      {
        id: entry.id,
        // A migrated task still counts against the day it was first due.
        due: dueDay(entry.moved ? (entry.migratedFrom ?? entry.due) : entry.due, entry.due),
        moved: Boolean(entry.moved),
        dropped: entry.status === "dropped" ? dueDay(entry.dropped ?? entry.updatedAt, null) : null,
        open: entry.status !== "dropped",
        pending: entry.status === "open",
        done:
          entry.status === "done" && entry.completedAt
            ? localDayNumber(entry.completedAt, offset)
            : null,
        created: localDayNumber(entry.createdAt, offset),
      },
    ];
  });

  const now = dayNumber(today);
  const weekEnd = Math.min(start + currentWeek * 7 - 1, dayNumber(goal.endDate));

  const weeks: GoalWeekScore[] = Array.from({ length: currentWeek }, (_, index) => {
    const from = start + index * 7;
    const to = Math.min(from + 6, dayNumber(goal.endDate));
    const within = (day: number | null) => day !== null && day >= from && day <= to;
    const stateOf = (t: (typeof tasks)[number]): GoalTaskState | null => {
      if (within(t.done)) return "done";
      if (within(t.dropped)) return "dropped";
      const missed =
        t.open &&
        t.due !== null &&
        t.due <= Math.min(to, now) &&
        t.created <= to &&
        (t.done === null || t.done > to);
      if (!missed) return null;
      return t.moved ? "migrated" : "open";
    };

    const listed = tasks.flatMap((t) => {
      const state = stateOf(t);
      return state ? [{ id: t.id, state }] : [];
    });
    const count = (state: GoalTaskState) => listed.filter((t) => t.state === state).length;
    return {
      week: index + 1,
      done: count("done"),
      planned: listed.length - count("dropped"),
      migrated: count("migrated"),
      dropped: count("dropped"),
      tasks: listed,
    };
  });

  const pending = tasks.filter((t) => t.pending);
  const dueLater = currentWeek
    ? pending.filter((t) => t.due !== null && t.due > now && t.due <= weekEnd).length
    : 0;
  const undated = pending.filter((t) => t.due === null).map((t) => t.id);

  return { ...goal, currentWeek, totalWeeks, weeks, dueLater, undated };
}
