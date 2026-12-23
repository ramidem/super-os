import { Injectable } from "@nestjs/common";
import type {
  CollectionEntity,
  CreateCollectionInput,
  UpdateCollectionInput,
} from "@super-os/contracts";
import { MemoryBaseRepository } from "../../database/memory/memory-base.repository";
import type { CollectionRepository } from "./collection.repository";

@Injectable()
export class MemoryCollectionRepository
  extends MemoryBaseRepository<
    CollectionEntity,
    CreateCollectionInput & { userId: string },
    UpdateCollectionInput
  >
  implements CollectionRepository
{
  protected buildEntity(
    id: string,
    input: CreateCollectionInput & { userId: string },
    timestamps: { createdAt: string; updatedAt: string },
  ): CollectionEntity {
    return {
      id,
      userId: input.userId,
      title: input.title,
      note: input.note ?? null,
      filterRules: input.filterRules ?? null,
      entryIds: input.entryIds ? [...input.entryIds] : [],
      ...timestamps,
    };
  }

  async findAllByUser(userId: string): Promise<CollectionEntity[]> {
    return Array.from(this.store.values()).filter((c) => c.userId === userId);
  }
}
