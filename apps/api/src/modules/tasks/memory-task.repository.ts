import { Injectable } from '@nestjs/common';
import type {
  CreateTaskInput,
  TaskEntity,
  UpdateTaskInput,
} from '@super-os/contracts';
import { MemoryBaseRepository } from '../../database/memory/memory-base.repository';
import type { TaskRepository } from './task.repository';

@Injectable()
export class MemoryTaskRepository
  extends MemoryBaseRepository<TaskEntity, CreateTaskInput, UpdateTaskInput>
  implements TaskRepository
{
  private readonly docs = new Map<string, Record<string, unknown>>();
  protected buildEntity(
    id: string,
    input: CreateTaskInput,
    timestamps: { createdAt: string; updatedAt: string },
  ): TaskEntity {
    return {
      id: input.id ?? id,
      title: input.title,
      entryType: input.entryType ?? 'task',
      folder: input.folder ?? 'Inbox',
      priority: input.priority ?? 'P2',
      status: 'open',
      notes: input.notes,
      url: input.url ?? null,
      due: input.due ?? null,
      startDate: input.startDate ?? null,
      flagged: Boolean(input.flagged),
      tags: input.tags ? [...input.tags] : [],
      alarms: input.alarms ? [...input.alarms] : [],
      recurrenceRule: input.recurrenceRule ?? null,
      parentId: input.parentId ?? null,
      attachments: input.attachments ? [...input.attachments] : [],
      owner: input.owner ?? null,
      why: input.why ?? null,
      note: input.note ?? null,
      details: input.details ?? null,
      source: input.source ?? null,
      weight: input.weight ?? 0,
      skipped: null,
      moved: 0,
      migratedFrom: input.migratedFrom ?? null,
      completed: null,
      completedAt: null,
      dropped: null,
      instructions: [],
      ...timestamps,
    };
  }

  override async create(input: CreateTaskInput): Promise<TaskEntity> {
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

  async getDoc(name: string): Promise<Record<string, unknown>> {
    return structuredClone(this.docs.get(name) ?? {});
  }

  async putDoc(name: string, data: Record<string, unknown>): Promise<void> {
    this.docs.set(name, structuredClone(data));
  }

  async findByFolder(folder: string): Promise<TaskEntity[]> {
    return Array.from(this.store.values()).filter(
      (task) => task.folder === folder,
    );
  }
}
