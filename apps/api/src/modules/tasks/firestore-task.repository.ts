import { Injectable } from '@nestjs/common';
import type {
  CreateTaskInput,
  TaskEntity,
  TaskPriority,
  TaskStatus,
  UpdateTaskInput,
} from '@super-os/contracts';
import { FirebaseService } from '../../database/firebase/firebase.service';
import { FirestoreBaseRepository } from '../../database/firebase/firestore-base.repository';
import type { TaskRepository } from './task.repository';

@Injectable()
export class FirestoreTaskRepository
  extends FirestoreBaseRepository<
    TaskEntity,
    CreateTaskInput & Record<string, unknown>,
    UpdateTaskInput & Record<string, unknown>
  >
  implements TaskRepository
{
  protected readonly collectionName = 'tasks';

  constructor(firebase: FirebaseService) {
    super(firebase.firestore);
  }

  protected toEntity(id: string, data: Record<string, unknown>): TaskEntity {
    return {
      id,
      title: String(data.title ?? ''),
      folder: String(data.folder ?? 'Inbox'),
      priority: (data.priority as TaskPriority) ?? 'P2',
      status: (data.status as TaskStatus) ?? 'open',
      notes: typeof data.notes === 'string' ? data.notes : undefined,
      createdAt: String(data.createdAt ?? new Date().toISOString()),
      updatedAt: String(data.updatedAt ?? new Date().toISOString()),
    };
  }

  override async create(input: CreateTaskInput): Promise<TaskEntity> {
    return super.create({
      ...input,
      priority: input.priority ?? 'P2',
      status: 'open',
    });
  }

  async findByFolder(folder: string): Promise<TaskEntity[]> {
    const snapshot = await this.collection.where('folder', '==', folder).get();
    return snapshot.docs.map((doc) =>
      this.toEntity(doc.id, doc.data() as Record<string, unknown>),
    );
  }
}
