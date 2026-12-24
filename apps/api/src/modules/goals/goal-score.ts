import type {
  EntryEntity,
  GoalEntity,
  GoalReport,
  GoalTaskState,
  GoalWeekScore,
  TaskRecurrenceRule,
} from "@super-os/contracts";
import { addRecurrence } from "../entries/recurrence";

const DAY_MS = 86_400_000;

const dayNumber = (day: string) => Math.floor(Date.parse(`${day.slice(0, 10)}T00:00:00Z`) / DAY_MS);
const isoDay = (day: number) => new Date(day * DAY_MS).toISOString().slice(0, 10);

/** Days a repeat fell on after its open copy, which never got a task of their own. */
const skippedDays = (rule: TaskRecurrenceRule, due: number, until: number) => {
  const days: number[] = [];
  let next = addRecurrence(isoDay(due), rule);
  while (dayNumber(next) <= until && (!rule.endDate || next <= rule.endDate)) {
    days.push(dayNumber(next));
    next = addRecurrence(next, rule);
  }
  return days;
};

// `migratedFrom` may hold a folder name rather than a date.
const dueDay = (value: string | null | undefined, fallback: string | null | undefined) => {
  const day = value && /^\d{4}-\d{2}-\d{2}/.test(value) ? value : fallback;
  return day ? dayNumber(day) : null;
};

/** `offset` is `Date.getTimezoneOffset()` of the viewer, in minutes. */
const localDayNumber = (timestamp: string, offset: number) =>
  Math.floor((Date.parse(timestamp) - offset * 60_000) / DAY_MS);

/**
 * A week's plan is what was added by its first day, due by its end and unfinished
 * when it began. Early work counts in its due week. Repeats skip the added-by rule.
 */
export function scoreGoal(
  goal: GoalEntity,
  entries: EntryEntity[],
  today: string,
  offset = 0,
): GoalReport {
  const start = dayNumber(goal.startDate);
  const end = dayNumber(goal.endDate);
  const totalWeeks = Math.ceil((end - start + 1) / 7);
  const elapsed = Math.floor((dayNumber(today) - start) / 7) + 1;
  const currentWeek = Math.max(0, Math.min(totalWeeks, elapsed));
  const now = dayNumber(today);
  const weekOf = (day: number) => start + Math.floor((day - start) / 7) * 7;

  const tasks = entries.flatMap((entry) => {
    if (entry.type !== "task") return [];
    if (!entry.tags?.some((tag) => goal.tags.includes(tag.toLowerCase()))) return [];
    const past = entry.pastDues ?? [];
    // Without a date history, a migrated task counts against the day it was first due.
    const legacy = entry.moved && !past.length;
    const due = dueDay(legacy ? (entry.migratedFrom ?? entry.due) : entry.due, entry.due);
    const was = past.map((p) => ({ due: dayNumber(p.due), at: localDayNumber(p.movedAt, offset) }));
    const finished =
      entry.status === "done" && entry.completedAt
        ? localDayNumber(entry.completedAt, offset)
        : null;
    // Finished in a week it was planned before being moved: it stays in that week.
    const kept =
      finished !== null &&
      was.some((p) => p.due <= weekOf(finished) + 6 && p.at >= weekOf(finished));
    const rule = entry.recurrenceRule;
    const task = {
      id: entry.id,
      repeats: Boolean(rule),
      was: rule ? [] : was,
      skipped: false,
      due,
      moved: Boolean(entry.moved),
      dropped:
        entry.status === "dropped"
          ? (dueDay(entry.dropped ?? entry.updatedAt, null) ?? -Infinity)
          : null,
      pending: entry.status === "open",
      // Work due after the goal ends earns this goal nothing.
      done:
        finished === null || kept || due === null
          ? finished
          : due <= end
            ? Math.max(finished, due)
            : null,
      created: localDayNumber(entry.createdAt, offset),
    };
    if (!rule || due === null) return [task];
    // A moved repeat leaves behind the old days whose week had already started.
    const left = was.flatMap((p) =>
      [p.due, ...skippedDays(rule, p.due, Math.min(p.at, end))].filter(
        (day) => day < due && weekOf(day) <= p.at,
      ),
    );
    const open = entry.status === "done" ? [] : skippedDays(rule, due, end);
    const skipped = [...left, ...open].map((day) => ({
      ...task,
      due: day,
      done: null,
      skipped: true,
      moved: false,
      pending: false,
    }));
    return [task, ...skipped];
  });

  const weekEnd = Math.min(start + currentWeek * 7 - 1, end);

  const weeks: GoalWeekScore[] = Array.from({ length: currentWeek }, (_, index) => {
    const from = start + index * 7;
    const to = Math.min(from + 6, end);
    const within = (day: number | null) => day !== null && day >= from && day <= to;
    const stateOf = (t: (typeof tasks)[number]): GoalTaskState | null => {
      // A repeat's copy is created when the last one is done, so its date says nothing.
      if (!t.repeats && t.created > from) return null;
      if (within(t.done)) return "done";
      // A drop keeps the miss in ended weeks, and in the week the task was due.
      const droppedDue =
        within(t.dropped) && t.due !== null && t.due >= from && (!t.skipped || t.due <= t.dropped!);
      const planned =
        (t.dropped === null || t.dropped > to || droppedDue) &&
        t.due !== null &&
        t.due <= (droppedDue ? to : Math.min(to, now)) &&
        // A habit cannot be redone, so a repeat counts only in its own week.
        (!t.repeats || t.due >= from);
      // Moved off this week after it had started.
      const movedAway = t.was.some((p) => p.due <= Math.min(to, now) && p.at >= from);
      const missed = (planned || movedAway) && (t.done === null || t.done > to);
      const outside = t.due !== null && t.due > end;
      if (!missed) return !t.skipped && !outside && within(t.dropped) ? "dropped" : null;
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
      tasks: [...new Map(listed.map((t) => [t.id, t])).values()],
    };
  });

  const pending = tasks.filter((t) => t.pending);
  const dueLater = currentWeek
    ? pending.filter((t) => t.due !== null && t.due > now && t.due <= weekEnd).length
    : 0;
  const undated = pending.filter((t) => t.due === null).map((t) => t.id);

  // Weeks with work in them, upcoming ones included.
  const weeksPlanned = new Set([
    ...weeks.filter((w) => w.planned).map((w) => start + (w.week - 1) * 7),
    ...tasks.flatMap((t) =>
      t.dropped === null &&
      t.due !== null &&
      t.due > now &&
      t.due >= start &&
      t.due <= end &&
      (t.repeats || t.created <= weekOf(t.due))
        ? [weekOf(t.due)]
        : [],
    ),
  ]).size;

  return { ...goal, currentWeek, totalWeeks, weeks, weeksPlanned, dueLater, undated };
}
