import { randomBytes } from 'node:crypto';
import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type {
  BriefResponse,
  ChecklistEntry,
  ChecklistMarkInput,
  ChecklistScope,
  CreateTaskInput,
  DayCountsInput,
  MetricsResponse,
  MigrateTaskInput,
  PutBriefInput,
  PutWeeklyReviewInput,
  PendingInstruction,
  ReminderWebhookPayload,
  TaskAction,
  TaskEntity,
  TaskInstruction,
  TaskNoteInput,
  TaskPriority,
  TaskRecurrenceRule,
  TaskStateFilter,
  UpdateTaskInput,
  WeeklyReviewEntity,
} from '@super-os/contracts';
import { TASK_REPOSITORY } from '../../database/tokens';
import type { TaskRepository } from './task.repository';

const PRIORITY_RANK: Record<TaskPriority, number> = {
  P0: 0,
  P1: 1,
  P2: 2,
  P3: 3,
  P4: 4,
};

const CHECKLIST_SCOPES: ChecklistScope[] = ['today', 'week', 'month'];

function periodKey(scope: ChecklistScope, isoDate: string): string {
  if (scope === 'today') return isoDate;
  if (scope === 'month') return isoDate.slice(0, 7);
  const d = new Date(`${isoDate}T00:00:00Z`);
  const day = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(week).padStart(2, '0')}`;
}

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function addRecurrence(isoDate: string, rule: TaskRecurrenceRule): string {
  const base = new Date(`${isoDate.slice(0, 10)}T00:00:00Z`);
  const step = Math.max(1, rule.interval ?? 1);
  if (rule.frequency === 'daily') base.setUTCDate(base.getUTCDate() + step);
  else if (rule.frequency === 'weekly')
    base.setUTCDate(base.getUTCDate() + step * 7);
  else if (rule.frequency === 'monthly')
    base.setUTCMonth(base.getUTCMonth() + step);
  else if (rule.frequency === 'yearly')
    base.setUTCFullYear(base.getUTCFullYear() + step);
  return base.toISOString().slice(0, 10);
}

function isoWeekRange(weekKey: string): { start: string; end: string } {
  const match = /^(\d{4})-W(\d{2})$/.exec(weekKey);
  if (!match) throw new BadRequestException(`Invalid week key: ${weekKey}`);
  const year = Number(match[1]);
  const week = Number(match[2]);
  const jan4 = new Date(Date.UTC(year, 0, 4));
  const jan4Day = jan4.getUTCDay() || 7;
  const mondayW1 = new Date(jan4);
  mondayW1.setUTCDate(jan4.getUTCDate() - (jan4Day - 1));
  const start = new Date(mondayW1);
  start.setUTCDate(mondayW1.getUTCDate() + (week - 1) * 7);
  const end = new Date(start);
  end.setUTCDate(start.getUTCDate() + 6);
  return {
    start: start.toISOString().slice(0, 10),
    end: end.toISOString().slice(0, 10),
  };
}

function compareTasks(a: TaskEntity, b: TaskEntity): number {
  const rankA = PRIORITY_RANK[a.priority] ?? 5;
  const rankB = PRIORITY_RANK[b.priority] ?? 5;
  if (rankA !== rankB) return rankA - rankB;

  const dueA = a.due ?? '9999-12-31';
  const dueB = b.due ?? '9999-12-31';
  if (dueA !== dueB) return dueA.localeCompare(dueB);

  return (b.weight ?? 0) - (a.weight ?? 0);
}

@Injectable()
export class TasksService {
  constructor(
    @Inject(TASK_REPOSITORY) private readonly tasks: TaskRepository,
  ) {}

  async findAll(
    folder?: string,
    state?: TaskStateFilter,
  ): Promise<TaskEntity[]> {
    const list = folder
      ? await this.tasks.findByFolder(folder)
      : await this.tasks.findAll();
    const filtered =
      !state || state === 'all'
        ? list
        : list.filter((task) => task.status === state);
    return [...filtered].sort(compareTasks);
  }

  async findNext(): Promise<TaskEntity | null> {
    const today = todayIso();
    const open = await this.findAll(undefined, 'open');
    return open.find((task) => task.skipped !== today) ?? null;
  }

  async findById(id: string): Promise<TaskEntity> {
    const task = await this.tasks.findById(id);
    if (!task) throw new NotFoundException(`Task ${id} not found`);
    return task;
  }

  async create(input: CreateTaskInput): Promise<TaskEntity> {
    const title = input.title?.trim();
    if (!title) throw new BadRequestException('Task title is required');
    return this.tasks.create({
      ...input,
      title,
      folder: input.folder?.trim() || 'Inbox',
    });
  }

  async update(id: string, input: UpdateTaskInput): Promise<TaskEntity> {
    const patch: UpdateTaskInput = { ...input };
    if (input.status !== undefined) {
      const existing = await this.findById(id);
      if (input.status === 'done' && existing.status !== 'done') {
        if (patch.completed === undefined) patch.completed = todayIso();
        if (patch.completedAt === undefined) {
          patch.completedAt = new Date().toISOString();
        }
        if (patch.dropped === undefined) patch.dropped = null;
      } else if (input.status !== 'done' && existing.status === 'done') {
        if (patch.completed === undefined) patch.completed = null;
        if (patch.completedAt === undefined) patch.completedAt = null;
      }
    }
    const updated = await this.tasks.update(id, patch);
    if (!updated) throw new NotFoundException(`Task ${id} not found`);
    return updated;
  }

  async act(id: string, action: TaskAction): Promise<TaskEntity> {
    const task = await this.findById(id);
    const today = todayIso();
    const patch: UpdateTaskInput = {};

    if (action === 'done' && task.status !== 'done') {
      patch.status = 'done';
      patch.completed = today;
      patch.completedAt = new Date().toISOString();
      patch.dropped = null;
    } else if (action === 'drop' && task.status !== 'dropped') {
      patch.status = 'dropped';
      patch.completed = null;
      patch.completedAt = null;
      patch.dropped = today;
    } else if (action === 'skip' && task.skipped !== today) {
      patch.skipped = today;
      patch.moved = (task.moved ?? 0) + 1;
    } else if (action === 'migrate') {
      return this.migrate(id);
    } else if (action === 'reopen') {
      patch.status = 'open';
      patch.completed = null;
      patch.completedAt = null;
      patch.dropped = null;
      if (task.skipped === today) {
        patch.skipped = null;
        patch.moved = Math.max(0, (task.moved ?? 0) - 1);
      }
    }

    if (Object.keys(patch).length === 0) return task;
    const updated = await this.update(id, patch);

    if (action === 'done' && task.status !== 'done' && task.recurrenceRule) {
      await this.spawnNextRecurrence(task, today);
    }

    return updated;
  }

  async migrate(id: string, input?: MigrateTaskInput): Promise<TaskEntity> {
    const task = await this.findById(id);
    const nextFolder =
      input?.folder?.trim() ||
      ((task.folder ?? 'Inbox').toLowerCase() === 'inbox'
        ? 'Next'
        : task.folder);
    const patch: UpdateTaskInput = {
      folder: nextFolder,
      moved: (task.moved ?? 0) + 1,
      migratedFrom: task.migratedFrom ?? task.due ?? task.folder ?? null,
    };
    if (input?.due !== undefined) {
      patch.due = input.due;
    }
    return this.update(id, patch);
  }

  private async spawnNextRecurrence(
    task: TaskEntity,
    today: string,
  ): Promise<void> {
    const rule = task.recurrenceRule;
    if (!rule) return;
    const baseDue = task.due ?? today;
    const nextDue = addRecurrence(baseDue, rule);
    if (rule.endDate && nextDue > rule.endDate) return;
    const nextStart = task.startDate
      ? addRecurrence(task.startDate, rule)
      : null;

    await this.tasks.create({
      title: task.title,
      entryType: task.entryType ?? 'task',
      folder: task.folder,
      priority: task.priority,
      notes: task.notes,
      url: task.url ?? null,
      due: nextDue,
      startDate: nextStart,
      flagged: task.flagged,
      tags: task.tags ?? [],
      alarms: task.alarms ?? [],
      recurrenceRule: rule,
      parentId: task.parentId ?? null,
      owner: task.owner ?? null,
      why: task.why ?? null,
      details: task.details ?? null,
      source: task.source ?? null,
      weight: task.weight ?? 0,
    });
  }

  async addNote(id: string, input: TaskNoteInput): Promise<TaskInstruction> {
    const text = input.text?.trim();
    if (!text) throw new BadRequestException('Note text is required');
    const task = await this.findById(id);
    const instruction: TaskInstruction = {
      id: randomBytes(4).toString('hex'),
      at: new Date().toISOString(),
      by: input.by?.trim() || 'api',
      text,
      reply: null,
    };
    const nextInstructions = [...(task.instructions ?? []), instruction];
    await this.update(id, { instructions: nextInstructions });
    return instruction;
  }

  async listPendingInstructions(): Promise<PendingInstruction[]> {
    const all = await this.tasks.findAll();
    const pending: PendingInstruction[] = [];
    for (const task of all) {
      for (const note of task.instructions ?? []) {
        if (!note.reply) {
          pending.push({ taskId: task.id, title: task.title, ...note });
        }
      }
    }
    return pending;
  }

  async replyToInstruction(
    noteId: string,
    input: TaskNoteInput,
  ): Promise<TaskInstruction> {
    const text = input.text?.trim();
    if (!text) throw new BadRequestException('Reply text is required');
    const all = await this.tasks.findAll();
    for (const task of all) {
      const instructions = task.instructions ?? [];
      const idx = instructions.findIndex((n) => n.id === noteId);
      if (idx !== -1) {
        const updated: TaskInstruction = {
          ...instructions[idx],
          reply: {
            at: new Date().toISOString(),
            by: input.by?.trim() || 'api',
            text,
          },
        };
        const nextInstructions = [...instructions];
        nextInstructions[idx] = updated;
        await this.update(task.id, { instructions: nextInstructions });
        return updated;
      }
    }
    throw new NotFoundException(`Instruction ${noteId} not found`);
  }

  async getBrief(on?: string): Promise<BriefResponse> {
    const raw = await this.tasks.getDoc('brief');
    const marks = (raw.marks as Record<string, string[]> | undefined) ?? {};
    const lists =
      (raw.checklists as Partial<Record<ChecklistScope, string[]>> | undefined) ??
      {};
    const day = on && /^\d{4}-\d{2}-\d{2}$/.test(on) ? on : todayIso();
    const checklists: Record<ChecklistScope, ChecklistEntry[]> = {
      today: [],
      week: [],
      month: [],
    };
    for (const scope of CHECKLIST_SCOPES) {
      const doneSet = new Set(marks[periodKey(scope, day)] ?? []);
      checklists[scope] = (lists[scope] ?? []).map((item) => ({
        item,
        done: doneSet.has(item),
      }));
    }
    const rest = { ...raw };
    delete rest.marks;
    return { ...(rest as Omit<BriefResponse, 'checklists'>), checklists };
  }

  async putBrief(input: PutBriefInput): Promise<BriefResponse> {
    const current = await this.tasks.getDoc('brief');
    const patch = { ...input } as Record<string, unknown>;
    delete patch.marks;
    await this.tasks.putDoc('brief', {
      ...current,
      ...patch,
      updated: new Date().toISOString(),
    });
    return this.getBrief();
  }

  async markChecklist(
    scope: ChecklistScope,
    input: ChecklistMarkInput,
  ): Promise<ChecklistEntry[]> {
    if (!CHECKLIST_SCOPES.includes(scope)) {
      throw new BadRequestException(`Invalid checklist scope: ${scope}`);
    }
    const doc = await this.tasks.getDoc('brief');
    const lists =
      (doc.checklists as Partial<Record<ChecklistScope, string[]>> | undefined) ??
      {};
    if (!(lists[scope] ?? []).includes(input.item)) {
      throw new NotFoundException(`Checklist item ${input.item} not found`);
    }
    const marks = (doc.marks as Record<string, string[]> | undefined) ?? {};
    const key = periodKey(scope, todayIso());
    const next = new Set(marks[key] ?? []);
    if (input.done) next.add(input.item);
    else next.delete(input.item);
    await this.tasks.putDoc('brief', {
      ...doc,
      marks: { ...marks, [key]: Array.from(next) },
    });
    const brief = await this.getBrief();
    return brief.checklists[scope];
  }

  async getMetrics(): Promise<MetricsResponse> {
    const [plan, targets, days, weeks, months, kpi] = await Promise.all([
      this.tasks.getDoc('plan'),
      this.tasks.getDoc('targets'),
      this.tasks.getDoc('days'),
      this.tasks.getDoc('weeks'),
      this.tasks.getDoc('months'),
      this.tasks.getDoc('kpi'),
    ]);
    return {
      plan: Object.keys(plan).length ? plan : null,
      targets: Object.keys(targets).length ? targets : null,
      days: Object.keys(days).length
        ? (days as Record<string, Record<string, unknown>>)
        : null,
      weeks: Object.keys(weeks).length ? weeks : null,
      months: Object.keys(months).length ? months : null,
      kpi: Object.keys(kpi).length ? kpi : null,
    };
  }

  async patchDay(
    day: string,
    counts: DayCountsInput,
  ): Promise<Record<string, unknown>> {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) {
      throw new BadRequestException(`Invalid date: ${day}`);
    }
    const days = await this.tasks.getDoc('days');
    const current = (days[day] as Record<string, unknown> | undefined) ?? {};
    const next = { ...current, ...counts };
    await this.tasks.putDoc('days', { ...days, [day]: next });
    return next;
  }

  async listReviews(): Promise<WeeklyReviewEntity[]> {
    const doc = await this.tasks.getDoc('reviews');
    const items = Object.values(doc).filter(
      (v): v is WeeklyReviewEntity =>
        Boolean(v && typeof v === 'object' && 'week' in v),
    );
    return items.sort((a, b) => b.week.localeCompare(a.week));
  }

  async putReview(
    week: string,
    input: PutWeeklyReviewInput,
  ): Promise<WeeklyReviewEntity> {
    const { start, end } = isoWeekRange(week);
    const allTasks = await this.tasks.findAll();
    const linkedTasks = allTasks.filter((task) => {
      if (task.completed && task.completed >= start && task.completed <= end) {
        return true;
      }
      if (task.dropped && task.dropped >= start && task.dropped <= end) {
        return true;
      }
      const updatedDay = task.updatedAt.slice(0, 10);
      if (
        (task.moved ?? 0) > 0 &&
        updatedDay >= start &&
        updatedDay <= end
      ) {
        return true;
      }
      return false;
    });

    const entry: WeeklyReviewEntity = {
      id: week,
      week,
      savedAt: new Date().toISOString().slice(0, 10),
      wentWell: input.wentWell ?? '',
      wentWrong: input.wentWrong ?? '',
      toImprove: input.toImprove ?? '',
      linkedTasks,
    };

    const doc = await this.tasks.getDoc('reviews');
    await this.tasks.putDoc('reviews', { ...doc, [week]: entry });
    return entry;
  }

  async fireDueReminders(
    webhookUrl?: string,
  ): Promise<{ sent: number; taskIds: string[] }> {
    const targetUrl = (
      webhookUrl?.trim() ||
      process.env.REMINDER_WEBHOOK_URL ||
      ''
    ).trim();
    if (!targetUrl) return { sent: 0, taskIds: [] };

    const now = Date.now();
    const today = todayIso();
    const open = await this.findAll(undefined, 'open');
    const dueTasks = open.filter((task) => {
      const hasAlarmDue = (task.alarms ?? []).some(
        (alarm) => alarm.at && Date.parse(alarm.at) <= now,
      );
      if (hasAlarmDue) return true;
      return Boolean(task.due && task.due <= today && (task.alarms?.length ?? 0) > 0);
    });

    const sentIds: string[] = [];
    for (const task of dueTasks) {
      const payload: ReminderWebhookPayload = {
        id: task.id,
        title: task.title,
        due: task.due ?? null,
        alarms: task.alarms ?? [],
        url: task.url ?? null,
      };
      const res = await fetch(targetUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) sentIds.push(task.id);
    }

    return { sent: sentIds.length, taskIds: sentIds };
  }

  async remove(id: string): Promise<{ deleted: true }> {
    const ok = await this.tasks.delete(id);
    if (!ok) throw new NotFoundException(`Task ${id} not found`);
    return { deleted: true };
  }
}
