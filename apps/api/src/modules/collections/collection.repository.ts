import type {
  CollectionEntity,
  CreateCollectionInput,
  UpdateCollectionInput,
} from "@super-os/contracts";
import type { BaseRepository } from "../../database/interfaces/base.repository";

export interface CollectionRepository extends BaseRepository<
  CollectionEntity,
  CreateCollectionInput & { userId: string },
  UpdateCollectionInput
> {
  findAllByUser(userId: string): Promise<CollectionEntity[]>;
}
