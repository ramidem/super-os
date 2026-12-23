import type { AttachmentEntity, CreateAttachmentInput } from "@super-os/contracts";

export interface AttachmentRepository {
  findByEntry(userId: string, entryId: string): Promise<AttachmentEntity[]>;
  findById(id: string): Promise<AttachmentEntity | null>;
  create(input: CreateAttachmentInput & { userId: string }): Promise<AttachmentEntity>;
  delete(id: string): Promise<boolean>;
}
