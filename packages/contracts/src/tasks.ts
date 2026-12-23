import type { BaseEntity } from './common';

export type TaskPriority = 'P0' | 'P1' | 'P2' | 'P3' | 'P4';
export type TaskStatus = 'open' | 'done' | 'dropped';
export type TaskEntryType = 'task' | 'event' | 'note';
export type TaskStateFilter = TaskStatus | 'all';
export type TaskAction = 'done' | 'drop' | 'skip' | 'reopen' | 'migrate';

export interface TaskInstructionReply {
  at: string;
  by: string;
  text: string;
}

export interface TaskInstruction {
  id: string;
  at: string;
  by: string;
  text: string;
  reply: TaskInstructionReply | null;
}

export interface TaskAlarm {
  at?: string | null;
  location?: string | null;
  offsetMinutes?: number | null;
}

export type TaskRecurrenceFrequency = 'daily' | 'weekly' | 'monthly' | 'yearly';

export interface TaskRecurrenceRule {
  frequency: TaskRecurrenceFrequency;
  interval?: number;
  endDate?: string | null;
  daysOfWeek?: number[];
  daysOfMonth?: number[];
}

export interface TaskAttachment {
  name: string;
  url: string;
  mimeType?: string | null;
}

export interface PendingInstruction extends TaskInstruction {
  taskId: string;
  title: string;
}

export interface TaskEntity extends BaseEntity {
  title: string;
  entryType?: TaskEntryType;
  folder: string;
  priority: TaskPriority;
  status: TaskStatus;
  notes?: string;
  url?: string | null;
  due?: string | null;
  startDate?: string | null;
  flagged?: boolean;
  tags?: string[];
  alarms?: TaskAlarm[];
  recurrenceRule?: TaskRecurrenceRule | null;
  parentId?: string | null;
  attachments?: TaskAttachment[];
  owner?: string | null;
  why?: string | null;
  note?: string | null;
  details?: string | null;
  source?: string | null;
  weight?: number;
  skipped?: string | null;
  moved?: number;
  migratedFrom?: string | null;
  completed?: string | null;
  completedAt?: string | null;
  dropped?: string | null;
  instructions?: TaskInstruction[];
}

export interface CreateTaskInput {
  id?: string;
  title: string;
  entryType?: TaskEntryType;
  folder?: string;
  priority?: TaskPriority;
  notes?: string;
  url?: string | null;
  due?: string | null;
  startDate?: string | null;
  flagged?: boolean;
  tags?: string[];
  alarms?: TaskAlarm[];
  recurrenceRule?: TaskRecurrenceRule | null;
  parentId?: string | null;
  attachments?: TaskAttachment[];
  owner?: string | null;
  why?: string | null;
  note?: string | null;
  details?: string | null;
  source?: string | null;
  weight?: number;
  migratedFrom?: string | null;
}

export interface UpdateTaskInput {
  title?: string;
  entryType?: TaskEntryType;
  folder?: string;
  priority?: TaskPriority;
  status?: TaskStatus;
  notes?: string;
  url?: string | null;
  due?: string | null;
  startDate?: string | null;
  flagged?: boolean;
  tags?: string[];
  alarms?: TaskAlarm[];
  recurrenceRule?: TaskRecurrenceRule | null;
  parentId?: string | null;
  attachments?: TaskAttachment[];
  owner?: string | null;
  why?: string | null;
  note?: string | null;
  details?: string | null;
  source?: string | null;
  weight?: number;
  skipped?: string | null;
  moved?: number;
  migratedFrom?: string | null;
  completed?: string | null;
  completedAt?: string | null;
  dropped?: string | null;
  instructions?: TaskInstruction[];
}

export interface MigrateTaskInput {
  folder?: string;
  due?: string | null;
}

export interface WeeklyReviewEntity {
  id: string;
  week: string;
  savedAt: string;
  wentWell: string;
  wentWrong: string;
  toImprove: string;
  linkedTasks: TaskEntity[];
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

export interface TaskNoteInput {
  text: string;
  by?: string;
}
