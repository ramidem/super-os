import type { UpsertUserInput, UserEntity } from "@super-os/contracts";
import type { BaseRepository } from "../../database/interfaces/base.repository";

export interface UserRepository extends BaseRepository<
  UserEntity,
  UpsertUserInput,
  Partial<UpsertUserInput>
> {
  findByEmail(email: string): Promise<UserEntity | null>;
  findByUsername(username: string): Promise<UserEntity | null>;
  upsert(id: string, input: UpsertUserInput): Promise<UserEntity>;
}
