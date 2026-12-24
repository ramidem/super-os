import type { BaseEntity } from "./common";

/** The real-world number a goal is after, typed by hand. */
export interface GoalResult {
  current: number;
  target: number;
  unit: string;
}

export interface GoalEntity extends BaseEntity {
  userId: string;
  title: string;
  /** Tasks carrying any of these tags (without "#") count towards the goal. */
  tags: string[];
  startDate: string;
  endDate: string;
  result?: GoalResult | null;
}

export interface CreateGoalInput {
  title: string;
  tags: string[];
  startDate: string;
  endDate: string;
  /** Left as saved when absent; `null` removes it. */
  result?: GoalResult | null;
}

export type GoalTaskState = "done" | "migrated" | "dropped" | "open";

export interface GoalTask {
  id: string;
  state: GoalTaskState;
}

export interface GoalCounts {
  done: number;
  planned: number;
  /** Part of `planned` that was moved on instead of finished. */
  migrated: number;
  /** Dropped that week. Not part of `planned`. */
  dropped: number;
}

export interface GoalWeekScore extends GoalCounts {
  week: number;
  /** The tasks behind the counts. */
  tasks: GoalTask[];
}

export interface GoalReport extends GoalEntity {
  currentWeek: number;
  totalWeeks: number;
  /** One score per started week, oldest first. */
  weeks: GoalWeekScore[];
  /** Weeks of the goal that hold planned work, upcoming ones included. */
  weeksPlanned: number;
  /** Open tasks due after today but still this week. Not planned yet. */
  dueLater: number;
  /** Ids of open tasks without a due date. */
  undated: string[];
}

export const GOAL_TARGET_PERCENT = 85;
export const GOAL_DEFAULT_DAYS = 84;
