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
  protected buildEntity(
    id: string,
    input: CreateTaskInput,
    timestamps: { createdAt: string; updatedAt: string },
  ): TaskEntity {
    return {
      id,
      title: input.title,
      folder: input.folder,
      priority: input.priority ?? 'P2',
      status: 'open',
      notes: input.notes,
      ...timestamps,
    };
  }

  async findByFolder(folder: string): Promise<TaskEntity[]> {
    return Array.from(this.store.values()).filter(
      (task) => task.folder === folder,
    );
  }
}
