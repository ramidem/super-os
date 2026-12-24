import type { BaseEntity } from "./common";

export type EntryType = "task" | "note" | "event";
export type EntryPriority = "P0" | "P1" | "P2" | "P3" | "P4";
export type EntryStatus = "open" | "done" | "dropped";
export type EntryStateFilter = EntryStatus | "all";
export type EntryAction = "done" | "drop" | "skip" | "reopen" | "migrate";

export interface TaskAlarm {
  at?: string | null;
  location?: string | null;
  offsetMinutes?: number | null;
}

export type TaskRecurrenceFrequency = "daily" | "weekly" | "monthly" | "yearly";

export interface TaskRecurrenceRule {
  frequency: TaskRecurrenceFrequency;
  interval?: number;
  endDate?: string | null;
  daysOfWeek?: number[];
  daysOfMonth?: number[];
}

export interface PastDue {
  due: string;
  movedAt: string;
}

export interface EntryBase extends BaseEntity {
  userId: string;
  type: EntryType;
  title: string;
  folder?: string;
  note?: string | null;
  url?: string | null;
  tags?: string[];
  flagged?: boolean;
  parentId?: string | null;
  owner?: string | null;
  source?: string | null;
}

export interface TaskEntry extends EntryBase {
  type: "task";
  folder: string;
  priority: EntryPriority;
  status: EntryStatus;
  due?: string | null;
  startDate?: string | null;
  alarms?: TaskAlarm[];
  recurrenceRule?: TaskRecurrenceRule | null;
  weight?: number;
  skipped?: string | null;
  moved?: number;
  migratedFrom?: string | null;
  completedAt?: string | null;
  dropped?: string | null;
  /** Due dates this task was moved off, so weeks already started keep the miss. */
  pastDues?: PastDue[];
}

export interface NoteEntry extends EntryBase {
  type: "note";
}

export interface EventEntry extends EntryBase {
  type: "event";
  startDate: string;
  endDate?: string | null;
  allDay?: boolean;
  location?: string | null;
  alarms?: TaskAlarm[];
  recurrenceRule?: TaskRecurrenceRule | null;
}

export type EntryEntity = TaskEntry | NoteEntry | EventEntry;

export interface CreateEntryInput {
  id?: string;
  userId?: string;
  type?: EntryType;
  title: string;
  folder?: string;
  priority?: EntryPriority;
  status?: EntryStatus;
  note?: string | null;
  url?: string | null;
  due?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  allDay?: boolean;
  location?: string | null;
  flagged?: boolean;
  tags?: string[];
  alarms?: TaskAlarm[];
  recurrenceRule?: TaskRecurrenceRule | null;
  parentId?: string | null;
  owner?: string | null;
  source?: string | null;
  weight?: number;
  migratedFrom?: string | null;
}

export interface UpdateEntryInput {
  type?: EntryType;
  title?: string;
  folder?: string;
  priority?: EntryPriority;
  status?: EntryStatus;
  note?: string | null;
  url?: string | null;
  due?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  allDay?: boolean;
  location?: string | null;
  flagged?: boolean;
  tags?: string[];
  alarms?: TaskAlarm[];
  recurrenceRule?: TaskRecurrenceRule | null;
  parentId?: string | null;
  owner?: string | null;
  source?: string | null;
  weight?: number;
  skipped?: string | null;
  moved?: number;
  migratedFrom?: string | null;
  completedAt?: string | null;
  dropped?: string | null;
}

export interface MigrateEntryInput {
  folder?: string;
  due?: string | null;
}

export interface CollectionFilterRules {
  type?: EntryType[];
  status?: EntryStatus[];
  tags?: string[];
  folder?: string[];
  priority?: EntryPriority[];
  flagged?: boolean;
  owner?: string;
  dueWindow?: "overdue" | "today" | "week" | "none";
}

export interface CollectionEntity extends BaseEntity {
  userId: string;
  title: string;
  note?: string | null;
  filterRules?: CollectionFilterRules | null;
  entryIds?: string[];
}

export interface CreateCollectionInput {
  title: string;
  note?: string | null;
  filterRules?: CollectionFilterRules | null;
  entryIds?: string[];
}

export interface UpdateCollectionInput {
  title?: string;
  note?: string | null;
  filterRules?: CollectionFilterRules | null;
  entryIds?: string[];
}

export interface AttachmentEntity {
  id: string;
  userId: string;
  entryId: string;
  name: string;
  mimeType: string;
  size: number;
  url: string;
  createdAt: string;
}

export interface CreateAttachmentInput {
  entryId: string;
  name: string;
  mimeType: string;
  size: number;
  url: string;
}

export interface WeeklyReviewEntity {
  id: string;
  userId: string;
  week: string;
  savedAt: string;
  wentWell: string;
  wentWrong: string;
  toImprove: string;
  linkedEntries: EntryEntity[];
}

export interface PutWeeklyReviewInput {
  wentWell: string;
  wentWrong: string;
  toImprove: string;
}

export interface ReminderWebhookPayload {
  id: string;
  title: string;
  due?: string | null;
  alarms?: TaskAlarm[];
  url?: string | null;
}

export const TASK_TITLE_MAX = 160;
