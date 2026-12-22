import type {
  CreateTaskInput,
  TaskEntity,
  UpdateTaskInput,
} from '@super-os/contracts';
import type { BaseRepository } from '../../database/interfaces/base.repository';

export interface TaskRepository
  extends BaseRepository<TaskEntity, CreateTaskInput, UpdateTaskInput> {
  findByFolder(folder: string): Promise<TaskEntity[]>;
  getDoc(name: string): Promise<Record<string, unknown>>;
  putDoc(name: string, data: Record<string, unknown>): Promise<void>;
}
