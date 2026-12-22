import { Injectable } from '@nestjs/common';
import type {
  CreateTaskInput,
  TaskEntity,
  TaskInstruction,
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
  private readonly docsCollectionName = 'task_docs';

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
      due: typeof data.due === 'string' ? data.due : null,
      owner: typeof data.owner === 'string' ? data.owner : null,
      why: typeof data.why === 'string' ? data.why : null,
      note: typeof data.note === 'string' ? data.note : null,
      details: typeof data.details === 'string' ? data.details : null,
      source: typeof data.source === 'string' ? data.source : null,
      weight: typeof data.weight === 'number' ? data.weight : 0,
      skipped: typeof data.skipped === 'string' ? data.skipped : null,
      moved: typeof data.moved === 'number' ? data.moved : 0,
      completed: typeof data.completed === 'string' ? data.completed : null,
      dropped: typeof data.dropped === 'string' ? data.dropped : null,
      instructions: Array.isArray(data.instructions)
        ? (data.instructions as TaskInstruction[])
        : [],
      createdAt: String(data.createdAt ?? new Date().toISOString()),
      updatedAt: String(data.updatedAt ?? new Date().toISOString()),
    };
  }

  override async create(input: CreateTaskInput): Promise<TaskEntity> {
    const payload = {
      ...input,
      folder: input.folder ?? 'Inbox',
      priority: input.priority ?? 'P2',
      status: 'open' as TaskStatus,
      due: input.due ?? null,
      owner: input.owner ?? null,
      why: input.why ?? null,
      note: input.note ?? null,
      details: input.details ?? null,
      source: input.source ?? null,
      weight: input.weight ?? 0,
      skipped: null,
      moved: 0,
      completed: null,
      dropped: null,
      instructions: [] as TaskInstruction[],
    };
    if (input.id) {
      const ref = this.collection.doc(input.id);
      const snap = await ref.get();
      if (snap.exists) {
        return this.toEntity(snap.id, snap.data() as Record<string, unknown>);
      }
      const now = new Date().toISOString();
      const data = { ...payload, createdAt: now, updatedAt: now };
      await ref.set(data);
      return this.toEntity(input.id, data);
    }
    return super.create(payload);
  }

  async getDoc(name: string): Promise<Record<string, unknown>> {
    const snap = await this.db.collection(this.docsCollectionName).doc(name).get();
    return snap.exists ? ((snap.data() as Record<string, unknown>) ?? {}) : {};
  }

  async putDoc(name: string, data: Record<string, unknown>): Promise<void> {
    await this.db.collection(this.docsCollectionName).doc(name).set(data);
  }

  async findByFolder(folder: string): Promise<TaskEntity[]> {
    const snapshot = await this.collection.where('folder', '==', folder).get();
    return snapshot.docs.map((doc) =>
      this.toEntity(doc.id, doc.data() as Record<string, unknown>),
    );
  }
}
