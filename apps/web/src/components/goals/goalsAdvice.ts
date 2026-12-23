import { GOAL_TARGET_PERCENT, type GoalReport, type GoalWeekScore } from "@super-os/contracts";
import { shortDate } from "./goalDates";
import { CLOSE_PERCENT, percentOf, totalScore } from "./goalScoreView";

export type ScoredGoal = GoalReport & { percent: number | null };

export interface GoalsSnapshot {
  today: string;
  total: number;
  /** Lowest score first, then ending soonest. Unscored goals last. */
  active: ScoredGoal[];
  upcoming: ScoredGoal[];
  ended: ScoredGoal[];
  percent: number | null;
}

export interface Advice {
  message: string;
  /** Set when the message names a goal. */
  focus?: ScoredGoal;
}

const daysBetween = (from: string, to: string) => (Date.parse(to) - Date.parse(from)) / 86_400_000;

const finished = (goal: ScoredGoal) => goal.weeks.slice(0, -1);
const thisWeek = (goal: ScoredGoal) => goal.weeks.at(-1);
const under = (percent: number | null, limit: number) => percent !== null && percent < limit;
const sum = (weeks: (GoalWeekScore | undefined)[]) =>
  totalScore(weeks.filter((week) => week !== undefined));

/** Percent of each finished week over all active goals, latest first. */
function history({ active }: GoalsSnapshot) {
  const length = Math.max(0, ...active.map((goal) => finished(goal).length));
  return Array.from({ length }, (_, ago) =>
    percentOf(sum(active.map((goal) => finished(goal).at(-1 - ago)))),
  );
}

const lastTwoWeeks = ({ active }: GoalsSnapshot) =>
  sum(active.flatMap((goal) => goal.weeks.slice(-2)));

const about = (focus: ScoredGoal | undefined, message: (goal: ScoredGoal) => string) =>
  focus ? { focus, message: message(focus) } : null;
const when = (condition: boolean, message: string) => (condition ? { message } : null);

type Rule = (snapshot: GoalsSnapshot) => Advice | null;

/** One entry per scenario. The first match wins. */
const RULES: Rule[] = [
  (s) => when(!s.total, "No goals yet. Pick one result for the next 12 weeks and give it a #tag."),
  (s) =>
    when(
      !s.active.length && !s.upcoming.length,
      s.total === 1
        ? "Your goal has ended. See how it went, then set the next one."
        : "Your goals have ended. See how they went, then set the next one.",
    ),
  (s) => {
    if (s.active.length) return null;
    return about(
      s.upcoming[0],
      (g) =>
        `${g.title} starts ${shortDate(g.startDate, s.today)}. Add its first tasks with due dates now.`,
    );
  },
  (s) => {
    const week = sum(s.active.flatMap((goal) => goal.weeks));
    return when(
      !week.planned && week.dropped > 0,
      "Everything planned was dropped. Still the right goal? Add one task you will do.",
    );
  },
  (s) => {
    const all = sum(s.active.flatMap((goal) => goal.weeks));
    if (all.planned || all.dropped || s.active.some((goal) => goal.dueLater)) return null;
    const soonest = [...s.active].sort((a, b) => a.endDate.localeCompare(b.endDate))[0];
    return soonest
      ? { message: `Nothing to score yet. Tag a task #${soonest.tags[0]} and give it a due date.` }
      : null;
  },
  (s) =>
    about(
      s.ended.find((g) => g.percent !== null && daysBetween(g.endDate, s.today) <= 7),
      (g) => `${g.title} ended at ${g.percent}%. Note what worked, then renew it or let it go.`,
    ),
  (s) =>
    about(
      s.active.find(
        (g) =>
          daysBetween(s.today, g.endDate) < 7 &&
          g.percent !== null &&
          g.percent >= GOAL_TARGET_PERCENT,
      ),
      (g) => `Last week of ${g.title} and you're on track. Finish what's left.`,
    ),
  (s) =>
    about(
      s.active.find(
        (g) => daysBetween(s.today, g.endDate) < 7 && under(g.percent, GOAL_TARGET_PERCENT),
      ),
      (g) => `Last week of ${g.title}. Pick the task that matters most and do it.`,
    ),
  (s) =>
    when(
      s.active.every((g) => g.currentWeek === 1) && !sum(s.active.map(thisWeek)).done,
      "First week. Do one small task today to get moving.",
    ),
  (s) => {
    const { done } = sum(s.active.map(thisWeek));
    return when(
      s.active.every((g) => g.currentWeek === 1),
      `Good start: ${done} done. Keep the next step small and dated.`,
    );
  },
  (s) =>
    about(
      s.active.find((g) => {
        const last = finished(g).slice(-2);
        return last.length === 2 && last.every((week) => week.planned && !week.done);
      }),
      (g) => `No progress on ${g.title} for 2 weeks. Do one 15-minute step, or rethink it.`,
    ),
  (s) =>
    about(
      s.active.find((g) => {
        const week = thisWeek(g);
        return (
          !week?.planned &&
          !week?.done &&
          !g.dueLater &&
          finished(g).some((earlier) => earlier.planned)
        );
      }),
      (g) => `Nothing planned for ${g.title} this week. Add one task with a due date.`,
    ),
  (s) => when(s.active.length > 3, tooManyGoals(s.active.length)),
  (s) => {
    const goal = s.active.find((g) => {
      const last = finished(g).at(-1);
      return last && last.planned >= 10 && under(percentOf(last), CLOSE_PERCENT);
    });
    return about(
      goal,
      (g) =>
        `${finished(g).at(-1)?.planned} tasks in a week is a lot. Choose 3 that move ${g.title}.`,
    );
  },
  (s) => {
    return when(
      s.active.length >= 2 && s.active.every((g) => under(g.percent, CLOSE_PERCENT)),
      "All goals are behind. Pause one and focus on the rest.",
    );
  },
  (s) =>
    s.percent !== null && s.percent >= CLOSE_PERCENT
      ? about(
          s.active.find((g) => under(g.percent, CLOSE_PERCENT)),
          (g) => `Doing well overall, but ${g.title} is behind. Give it your first task tomorrow.`,
        )
      : null,
  (s) => {
    const [last, before] = history(s);
    return last != null && before != null && before - last >= 15
      ? { message: `Down from ${before}% to ${last}%. Plan less this week and finish it.` }
      : null;
  },
  (s) => {
    const [last, before] = history(s);
    return last != null && before != null && last - before >= 15 && last < GOAL_TARGET_PERCENT
      ? { message: `Up from ${before}% to ${last}%. Repeat what worked.` }
      : null;
  },
  (s) => {
    const { planned, migrated } = lastTwoWeeks(s);
    return when(
      planned > 0 && migrated / planned >= 0.3,
      "Tasks keep moving. Split the oldest into a step you can do today.",
    );
  },
  (s) => {
    const { done, dropped } = lastTwoWeeks(s);
    return when(dropped > done, "More dropped than done. Plan only what you mean to do.");
  },
  (s) => {
    const count = new Set(s.active.flatMap((goal) => goal.undated)).size;
    return when(
      count > 0,
      count === 1
        ? "1 goal task has no due date, so it doesn't count yet. Date it."
        : `${count} goal tasks have no due date, so they don't count yet. Date them.`,
    );
  },
  (s) => {
    const weeks = history(s);
    const miss = weeks.findIndex((p) => p === null || p < GOAL_TARGET_PERCENT);
    const streak = miss === -1 ? weeks.length : miss;
    return when(streak >= 3, `${streak} weeks on target. Keep this pace, no need to add more.`);
  },
  (s) =>
    when(s.percent === 100, "All planned work done. If it felt easy, aim a bit higher next week."),
  (s) =>
    when(
      s.percent !== null && s.percent >= GOAL_TARGET_PERCENT,
      "On track. 85% is the target, so no need to chase every task.",
    ),
  (s) =>
    when(
      s.percent !== null && s.percent >= CLOSE_PERCENT,
      "Close. Finish one open task before adding new ones.",
    ),
  (s) =>
    when(s.percent !== null, "Behind. Cut this week to 1-3 tasks and start with the smallest."),
];

export const tooManyGoals = (count: number) =>
  `${count} goals split your time. Keep 3 or fewer active.`;

export function adviceFor(snapshot: GoalsSnapshot): Advice | null {
  for (const rule of RULES) {
    const advice = rule(snapshot);
    if (advice) return advice;
  }
  return null;
}
