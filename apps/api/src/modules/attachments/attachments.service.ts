import { BadRequestException, Inject, Injectable, NotFoundException } from "@nestjs/common";
import type { AttachmentEntity, CreateAttachmentInput } from "@super-os/contracts";
import { ATTACHMENT_REPOSITORY } from "../../database/tokens";
import type { AttachmentRepository } from "./attachment.repository";

@Injectable()
export class AttachmentsService {
  constructor(
    @Inject(ATTACHMENT_REPOSITORY)
    private readonly attachments: AttachmentRepository,
  ) {}

  findByEntry(entryId: string, userId = "owner"): Promise<AttachmentEntity[]> {
    if (!entryId) throw new BadRequestException("entryId is required");
    return this.attachments.findByEntry(userId, entryId);
  }

  create(input: CreateAttachmentInput, userId = "owner"): Promise<AttachmentEntity> {
    if (!input.entryId || !input.name || !input.url) {
      throw new BadRequestException("entryId, name, and url are required");
    }
    return this.attachments.create({ ...input, userId });
  }

  async remove(id: string, userId = "owner"): Promise<{ deleted: true }> {
    const existing = await this.attachments.findById(id);
    if (!existing || existing.userId !== userId) {
      throw new NotFoundException(`Attachment ${id} not found`);
    }
    await this.attachments.delete(id);
    return { deleted: true };
  }
}
