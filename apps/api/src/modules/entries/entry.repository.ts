import type { CreateEntryInput, EntryEntity, UpdateEntryInput } from "@super-os/contracts";
import type { BaseRepository } from "../../database/interfaces/base.repository";

export interface EntryRepository extends BaseRepository<
  EntryEntity,
  CreateEntryInput,
  UpdateEntryInput
> {
  findAllByUser(userId: string): Promise<EntryEntity[]>;
  findByFolder(userId: string, folder: string): Promise<EntryEntity[]>;
}
