import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { addRecurrence } from "./recurrence";
import type {
  CreateEntryInput,
  EntryAction,
  EntryEntity,
  EntryPriority,
  EntryStateFilter,
  EntryType,
  MigrateEntryInput,
  ReminderWebhookPayload,
  TaskEntry,
  TaskRecurrenceRule,
  UpdateEntryInput,
  PastDue,
} from "@super-os/contracts";
import { TASK_TITLE_MAX } from "@super-os/contracts";
import { ENTRY_REPOSITORY } from "../../database/tokens";
import type { EntryRepository } from "./entry.repository";

const PRIORITY_RANK: Record<EntryPriority, number> = {
  P0: 0,
  P1: 1,
  P2: 2,
  P3: 3,
  P4: 4,
};

function assertTitleLength(type: EntryType, title: string): void {
  if (type === "task" && title.length > TASK_TITLE_MAX) {
    throw new BadRequestException(
      `Task title is limited to ${TASK_TITLE_MAX} characters. Put the rest in a note.`,
    );
  }
}

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function pastDuesAfterMove(task: TaskEntry, due: string): PastDue[] {
  const movedAt = new Date().toISOString();
  // Tasks migrated before history existed only remember their first date.
  const first = task.moved && /^\d{4}-\d{2}-\d{2}/.test(task.migratedFrom ?? "");
  const past = task.pastDues ?? (first ? [{ due: task.migratedFrom!, movedAt }] : []);
  return [...past, { due, movedAt }];
}

function compareEntries(a: EntryEntity, b: EntryEntity): number {
  const rankA = a.type === "task" ? (PRIORITY_RANK[a.priority] ?? 5) : 5;
  const rankB = b.type === "task" ? (PRIORITY_RANK[b.priority] ?? 5) : 5;
  if (rankA !== rankB) return rankA - rankB;

  const dueA =
    a.type === "task" ? (a.due ?? "9999-12-31") : a.type === "event" ? a.startDate : "9999-12-31";
  const dueB =
    b.type === "task" ? (b.due ?? "9999-12-31") : b.type === "event" ? b.startDate : "9999-12-31";
  if (dueA !== dueB) return dueA.localeCompare(dueB);

  const weightA = a.type === "task" ? (a.weight ?? 0) : 0;
  const weightB = b.type === "task" ? (b.weight ?? 0) : 0;
  return weightB - weightA;
}

@Injectable()
export class EntriesService {
  constructor(@Inject(ENTRY_REPOSITORY) private readonly entries: EntryRepository) {}

  async findAll(
    userId = "owner",
    folder?: string,
    state?: EntryStateFilter,
    type?: EntryType,
  ): Promise<EntryEntity[]> {
    const list = folder
      ? await this.entries.findByFolder(userId, folder)
      : await this.entries.findAllByUser(userId);
    const byType = type ? list.filter((e) => e.type === type) : list;
    const filtered =
      !state || state === "all"
        ? byType
        : byType.filter((e) => e.type === "task" && e.status === state);
    return [...filtered].sort(compareEntries);
  }

  async findNext(userId = "owner"): Promise<TaskEntry | null> {
    const today = todayIso();
    const open = (await this.findAll(userId, undefined, "open", "task")) as TaskEntry[];
    return open.find((task) => task.skipped !== today) ?? null;
  }

  async findById(id: string, userId = "owner"): Promise<EntryEntity> {
    const entry = await this.entries.findById(id);
    if (!entry || entry.userId !== userId) {
      throw new NotFoundException(`Entry ${id} not found`);
    }
    return entry;
  }

  private async validateParent(
    userId: string,
    childType: EntryType,
    parentId?: string | null,
    selfId?: string,
  ): Promise<void> {
    if (!parentId) return;
    if (selfId && parentId === selfId) {
      throw new BadRequestException("Entry cannot be its own parent");
    }
    if (childType === "event") {
      throw new BadRequestException("Event entries cannot be nested under a parent");
    }
    await this.findById(parentId, userId);
  }

  async create(input: CreateEntryInput, userId = "owner"): Promise<EntryEntity> {
    const title = input.title?.trim();
    if (!title) throw new BadRequestException("Entry title is required");
    const type: EntryType = input.type ?? "task";
    assertTitleLength(type, title);
    await this.validateParent(userId, type, input.parentId);
    const entry = await this.entries.create({
      ...input,
      userId,
      type,
      title,
      folder: input.folder?.trim() || "Inbox",
    });
    // A known id returns the stored entry, which may belong to someone else.
    if (entry.userId !== userId) throw new ConflictException("Entry id is already taken");
    return entry;
  }

  async update(id: string, input: UpdateEntryInput, userId = "owner"): Promise<EntryEntity> {
    const existing = await this.findById(id, userId);
    const nextType = input.type ?? existing.type;
    if (input.parentId !== undefined) {
      await this.validateParent(userId, nextType, input.parentId, id);
    }

    // Longer legacy titles stay editable as long as they do not grow.
    if (input.title !== undefined && input.title.length > existing.title.length) {
      assertTitleLength(nextType, input.title);
    }

    // `pastDues` is written here only, so it is not part of the public input.
    const patch: UpdateEntryInput & Pick<TaskEntry, "pastDues"> = { ...input };
    if (input.status !== undefined && existing.type === "task") {
      if (input.status === "done" && existing.status !== "done") {
        if (patch.completedAt === undefined) {
          patch.completedAt = new Date().toISOString();
        }
        if (patch.dropped === undefined) patch.dropped = null;
      } else if (input.status !== "done" && existing.status === "done") {
        if (patch.completedAt === undefined) patch.completedAt = null;
      }
    }

    const { due } = patch;
    if (
      existing.type === "task" &&
      existing.status === "open" &&
      existing.due &&
      due !== undefined &&
      due?.slice(0, 10) !== existing.due.slice(0, 10)
    ) {
      patch.pastDues = pastDuesAfterMove(existing, existing.due);
    }

    const updated = await this.entries.update(id, patch);
    if (!updated) throw new NotFoundException(`Entry ${id} not found`);
    return updated;
  }

  async act(id: string, action: EntryAction, userId = "owner"): Promise<EntryEntity> {
    const entry = await this.findById(id, userId);
    if (entry.type !== "task") {
      throw new BadRequestException(`Action "${action}" is only supported on task entries`);
    }

    const today = todayIso();
    const patch: UpdateEntryInput = {};

    if (action === "done" && entry.status !== "done") {
      patch.status = "done";
      patch.completedAt = new Date().toISOString();
      patch.dropped = null;
    } else if (action === "drop" && entry.status !== "dropped") {
      patch.status = "dropped";
      patch.completedAt = null;
      patch.dropped = today;
    } else if (action === "skip" && entry.skipped !== today) {
      patch.skipped = today;
      patch.moved = (entry.moved ?? 0) + 1;
    } else if (action === "migrate") {
      return this.migrate(id, undefined, userId);
    } else if (action === "reopen") {
      patch.status = "open";
      patch.completedAt = null;
      patch.dropped = null;
      if (entry.skipped === today) {
        patch.skipped = null;
        patch.moved = Math.max(0, (entry.moved ?? 0) - 1);
      }
    }

    if (Object.keys(patch).length === 0) return entry;
    const updated = await this.update(id, patch, userId);

    if (action === "done" && entry.status !== "done" && entry.recurrenceRule) {
      await this.spawnNextRecurrence(entry, today, userId);
    }

    return updated;
  }

  async migrate(id: string, input?: MigrateEntryInput, userId = "owner"): Promise<EntryEntity> {
    const entry = await this.findById(id, userId);
    if (entry.type !== "task") {
      throw new BadRequestException("Only task entries can be migrated");
    }
    const nextFolder =
      input?.folder?.trim() ||
      ((entry.folder ?? "Inbox").toLowerCase() === "inbox" ? "Next" : entry.folder);
    const patch: UpdateEntryInput = {
      folder: nextFolder,
      moved: (entry.moved ?? 0) + 1,
      migratedFrom: entry.migratedFrom ?? entry.due ?? entry.folder ?? null,
    };
    if (input?.due !== undefined) {
      patch.due = input.due;
    }
    return this.update(id, patch, userId);
  }

  private async spawnNextRecurrence(task: TaskEntry, today: string, userId: string): Promise<void> {
    const rule = task.recurrenceRule;
    if (!rule) return;
    const baseDue = task.due ?? today;
    const nextDue = addRecurrence(baseDue, rule);
    if (rule.endDate && nextDue > rule.endDate) return;
    const nextStart = task.startDate ? addRecurrence(task.startDate, rule) : null;

    await this.entries.create({
      userId,
      type: "task",
      title: task.title,
      folder: task.folder,
      priority: task.priority,
      note: task.note ?? null,
      url: task.url ?? null,
      due: nextDue,
      startDate: nextStart,
      flagged: task.flagged,
      tags: task.tags ?? [],
      alarms: task.alarms ?? [],
      recurrenceRule: rule,
      parentId: task.parentId ?? null,
      owner: task.owner ?? null,
      source: task.source ?? null,
      weight: task.weight ?? 0,
    });
  }

  async fireDueReminders(
    userId = "owner",
    webhookUrl?: string,
  ): Promise<{ sent: number; entryIds: string[] }> {
    const targetUrl = (webhookUrl ?? process.env.REMINDER_WEBHOOK_URL ?? "").trim();
    if (!targetUrl) {
      throw new BadRequestException("Reminder webhook URL is not configured");
    }

    const nowMs = Date.now();
    const entries = await this.findAll(userId);
    const dueEntries = entries.filter((entry) => {
      if (entry.type === "note") return false;
      if (entry.type === "task" && entry.status !== "open") return false;
      if (!entry.alarms?.length) return false;
      const dueRef = entry.type === "task" ? entry.due : entry.startDate;
      return entry.alarms.some((alarm) => {
        if (alarm.at) {
          const atMs = Date.parse(alarm.at);
          return Number.isFinite(atMs) && atMs <= nowMs;
        }
        if (dueRef && typeof alarm.offsetMinutes === "number") {
          const dueMs = Date.parse(dueRef);
          if (!Number.isFinite(dueMs)) return false;
          return dueMs + alarm.offsetMinutes * 60_000 <= nowMs;
        }
        return false;
      });
    });

    const sentIds: string[] = [];
    for (const entry of dueEntries) {
      const payload: ReminderWebhookPayload = {
        id: entry.id,
        title: entry.title,
        due:
          entry.type === "task"
            ? (entry.due ?? null)
            : entry.type === "event"
              ? entry.startDate
              : null,
        alarms: entry.type === "note" ? [] : (entry.alarms ?? []),
        url: entry.url ?? null,
      };
      const res = await fetch(targetUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        sentIds.push(entry.id);
      }
    }

    return { sent: sentIds.length, entryIds: sentIds };
  }

  async remove(id: string, userId = "owner"): Promise<{ deleted: true }> {
    await this.findById(id, userId);
    const ok = await this.entries.delete(id);
    if (!ok) throw new NotFoundException(`Entry ${id} not found`);
    return { deleted: true };
  }
}
