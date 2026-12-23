import { BadRequestException, Inject, Injectable, NotFoundException } from "@nestjs/common";
import type {
  CollectionEntity,
  CreateCollectionInput,
  UpdateCollectionInput,
} from "@super-os/contracts";
import { COLLECTION_REPOSITORY } from "../../database/tokens";
import type { CollectionRepository } from "./collection.repository";

@Injectable()
export class CollectionsService {
  constructor(
    @Inject(COLLECTION_REPOSITORY)
    private readonly collections: CollectionRepository,
  ) {}

  findAll(userId = "owner"): Promise<CollectionEntity[]> {
    return this.collections.findAllByUser(userId);
  }

  async findById(id: string, userId = "owner"): Promise<CollectionEntity> {
    const col = await this.collections.findById(id);
    if (!col || col.userId !== userId) {
      throw new NotFoundException(`Collection ${id} not found`);
    }
    return col;
  }

  create(input: CreateCollectionInput, userId = "owner"): Promise<CollectionEntity> {
    const title = input.title?.trim();
    if (!title) throw new BadRequestException("Collection title is required");
    return this.collections.create({ ...input, title, userId });
  }

  async update(
    id: string,
    input: UpdateCollectionInput,
    userId = "owner",
  ): Promise<CollectionEntity> {
    await this.findById(id, userId);
    const updated = await this.collections.update(id, input);
    if (!updated) throw new NotFoundException(`Collection ${id} not found`);
    return updated;
  }

  async remove(id: string, userId = "owner"): Promise<{ deleted: true }> {
    await this.findById(id, userId);
    const ok = await this.collections.delete(id);
    if (!ok) throw new NotFoundException(`Collection ${id} not found`);
    return { deleted: true };
  }
}
