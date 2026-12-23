import { Injectable } from "@nestjs/common";
import type {
  CreateEntryInput,
  EntryEntity,
  EntryType,
  UpdateEntryInput,
} from "@super-os/contracts";
import { MemoryBaseRepository } from "../../database/memory/memory-base.repository";
import type { EntryRepository } from "./entry.repository";

@Injectable()
export class MemoryEntryRepository
  extends MemoryBaseRepository<EntryEntity, CreateEntryInput, UpdateEntryInput>
  implements EntryRepository
{
  protected buildEntity(
    id: string,
    input: CreateEntryInput,
    timestamps: { createdAt: string; updatedAt: string },
  ): EntryEntity {
    const type: EntryType = input.type ?? "task";
    const base = {
      id: input.id ?? id,
      userId: input.userId ?? "owner",
      type,
      title: input.title,
      folder: input.folder ?? "Inbox",
      note: input.note ?? null,
      url: input.url ?? null,
      tags: input.tags ? [...input.tags] : [],
      flagged: Boolean(input.flagged),
      parentId: input.parentId ?? null,
      owner: input.owner ?? null,
      source: input.source ?? null,
      ...timestamps,
    };

    if (type === "note") {
      return { ...base, type: "note" };
    }

    if (type === "event") {
      return {
        ...base,
        type: "event",
        startDate: input.startDate ?? timestamps.createdAt,
        endDate: input.endDate ?? null,
        allDay: Boolean(input.allDay),
        location: input.location ?? null,
        alarms: input.alarms ? [...input.alarms] : [],
        recurrenceRule: input.recurrenceRule ?? null,
      };
    }

    return {
      ...base,
      type: "task",
      folder: input.folder ?? "Inbox",
      priority: input.priority ?? "P2",
      status: input.status ?? "open",
      due: input.due ?? null,
      startDate: input.startDate ?? null,
      alarms: input.alarms ? [...input.alarms] : [],
      recurrenceRule: input.recurrenceRule ?? null,
      weight: input.weight ?? 0,
      skipped: null,
      moved: 0,
      migratedFrom: input.migratedFrom ?? null,
      completedAt: null,
      dropped: null,
    };
  }

  override async create(input: CreateEntryInput): Promise<EntryEntity> {
    if (input.id) {
      const existing = this.store.get(input.id);
      if (existing) return existing;
      const now = new Date().toISOString();
      const entity = this.buildEntity(input.id, input, {
        createdAt: now,
        updatedAt: now,
      });
      this.store.set(input.id, entity);
      return entity;
    }
    return super.create(input);
  }

  async findAllByUser(userId: string): Promise<EntryEntity[]> {
    return Array.from(this.store.values()).filter((e) => e.userId === userId);
  }

  async findByFolder(userId: string, folder: string): Promise<EntryEntity[]> {
    return Array.from(this.store.values()).filter(
      (e) => e.userId === userId && e.folder === folder,
    );
  }
}
