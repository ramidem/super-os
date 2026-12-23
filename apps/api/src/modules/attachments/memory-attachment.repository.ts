import { randomUUID } from "node:crypto";
import { Injectable } from "@nestjs/common";
import type { AttachmentEntity, CreateAttachmentInput } from "@super-os/contracts";
import type { AttachmentRepository } from "./attachment.repository";

@Injectable()
export class MemoryAttachmentRepository implements AttachmentRepository {
  private readonly store = new Map<string, AttachmentEntity>();

  async findByEntry(userId: string, entryId: string): Promise<AttachmentEntity[]> {
    return Array.from(this.store.values()).filter(
      (a) => a.userId === userId && a.entryId === entryId,
    );
  }

  async findById(id: string): Promise<AttachmentEntity | null> {
    return this.store.get(id) ?? null;
  }

  async create(input: CreateAttachmentInput & { userId: string }): Promise<AttachmentEntity> {
    const entity: AttachmentEntity = {
      id: randomUUID(),
      userId: input.userId,
      entryId: input.entryId,
      name: input.name,
      mimeType: input.mimeType,
      size: input.size,
      url: input.url,
      createdAt: new Date().toISOString(),
    };
    this.store.set(entity.id, entity);
    return entity;
  }

  async delete(id: string): Promise<boolean> {
    return this.store.delete(id);
  }
}
