import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import type {
  CreateTaskInput,
  TaskEntity,
  UpdateTaskInput,
} from '@super-os/contracts';
import { TASK_REPOSITORY } from '../../database/tokens';
import type { TaskRepository } from './task.repository';

@Injectable()
export class TasksService {
  constructor(
    @Inject(TASK_REPOSITORY) private readonly tasks: TaskRepository,
  ) {}

  findAll(folder?: string): Promise<TaskEntity[]> {
    return folder ? this.tasks.findByFolder(folder) : this.tasks.findAll();
  }

  async findById(id: string): Promise<TaskEntity> {
    const task = await this.tasks.findById(id);
    if (!task) throw new NotFoundException(`Task ${id} not found`);
    return task;
  }

  create(input: CreateTaskInput): Promise<TaskEntity> {
    return this.tasks.create(input);
  }

  async update(id: string, input: UpdateTaskInput): Promise<TaskEntity> {
    const updated = await this.tasks.update(id, input);
    if (!updated) throw new NotFoundException(`Task ${id} not found`);
    return updated;
  }

  async remove(id: string): Promise<{ deleted: true }> {
    const ok = await this.tasks.delete(id);
    if (!ok) throw new NotFoundException(`Task ${id} not found`);
    return { deleted: true };
  }
}
