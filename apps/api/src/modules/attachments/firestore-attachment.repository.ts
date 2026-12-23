import { Injectable } from "@nestjs/common";
import type { AttachmentEntity, CreateAttachmentInput } from "@super-os/contracts";
import { FirebaseService } from "../../database/firebase/firebase.service";
import type { AttachmentRepository } from "./attachment.repository";

@Injectable()
export class FirestoreAttachmentRepository implements AttachmentRepository {
  private readonly collectionName = "attachments";

  constructor(private readonly firebase: FirebaseService) {}

  private get collection() {
    return this.firebase.firestore.collection(this.collectionName);
  }

  private toEntity(id: string, data: Record<string, unknown>): AttachmentEntity {
    return {
      id,
      userId: String(data.userId ?? "owner"),
      entryId: String(data.entryId ?? ""),
      name: String(data.name ?? ""),
      mimeType: String(data.mimeType ?? "application/octet-stream"),
      size: typeof data.size === "number" ? data.size : 0,
      url: String(data.url ?? ""),
      createdAt: String(data.createdAt ?? new Date().toISOString()),
    };
  }

  async findByEntry(userId: string, entryId: string): Promise<AttachmentEntity[]> {
    const snap = await this.collection
      .where("userId", "==", userId)
      .where("entryId", "==", entryId)
      .get();
    return snap.docs.map((d) => this.toEntity(d.id, d.data() as Record<string, unknown>));
  }

  async findById(id: string): Promise<AttachmentEntity | null> {
    const snap = await this.collection.doc(id).get();
    if (!snap.exists) return null;
    return this.toEntity(snap.id, snap.data() as Record<string, unknown>);
  }

  async create(input: CreateAttachmentInput & { userId: string }): Promise<AttachmentEntity> {
    const data = {
      ...input,
      createdAt: new Date().toISOString(),
    };
    const ref = await this.collection.add(data);
    return this.toEntity(ref.id, data);
  }

  async delete(id: string): Promise<boolean> {
    const ref = this.collection.doc(id);
    const snap = await ref.get();
    if (!snap.exists) return false;
    await ref.delete();
    return true;
  }
}
