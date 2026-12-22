import type { BaseEntity } from '@super-os/contracts';
import type { CollectionReference, Firestore } from 'firebase-admin/firestore';
import type { BaseRepository } from '../interfaces/base.repository';

export abstract class FirestoreBaseRepository<
  T extends BaseEntity,
  TCreate extends Record<string, unknown>,
  TUpdate extends Record<string, unknown>,
> implements BaseRepository<T, TCreate, TUpdate>
{
  protected abstract readonly collectionName: string;

  protected constructor(protected readonly db: Firestore) {}

  protected get collection(): CollectionReference {
    return this.db.collection(this.collectionName);
  }

  protected abstract toEntity(id: string, data: Record<string, unknown>): T;

  async findAll(): Promise<T[]> {
    const snapshot = await this.collection.get();
    return snapshot.docs.map((doc) =>
      this.toEntity(doc.id, doc.data() as Record<string, unknown>),
    );
  }

  async findById(id: string): Promise<T | null> {
    const doc = await this.collection.doc(id).get();
    if (!doc.exists) return null;
    return this.toEntity(doc.id, (doc.data() ?? {}) as Record<string, unknown>);
  }

  async create(input: TCreate): Promise<T> {
    const now = new Date().toISOString();
    const docRef = this.collection.doc();
    const payload = {
      ...input,
      createdAt: now,
      updatedAt: now,
    };
    await docRef.set(payload);
    return this.toEntity(docRef.id, payload);
  }

  async update(id: string, input: TUpdate): Promise<T | null> {
    const docRef = this.collection.doc(id);
    const existing = await docRef.get();
    if (!existing.exists) return null;

    const patch = {
      ...input,
      updatedAt: new Date().toISOString(),
    };
    await docRef.set(patch, { merge: true });
    const updated = await docRef.get();
    return this.toEntity(
      updated.id,
      (updated.data() ?? {}) as Record<string, unknown>,
    );
  }

  async delete(id: string): Promise<boolean> {
    const docRef = this.collection.doc(id);
    const existing = await docRef.get();
    if (!existing.exists) return false;
    await docRef.delete();
    return true;
  }
}
