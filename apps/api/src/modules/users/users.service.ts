import { BadRequestException, Inject, Injectable } from "@nestjs/common";
import type { UpsertUserInput, UserEntity } from "@super-os/contracts";
import { USER_REPOSITORY } from "../../database/tokens";
import type { UserRepository } from "./user.repository";

@Injectable()
export class UsersService {
  constructor(@Inject(USER_REPOSITORY) private readonly users: UserRepository) {}

  findAll(): Promise<UserEntity[]> {
    return this.users.findAll();
  }

  findById(id: string): Promise<UserEntity | null> {
    return this.users.findById(id);
  }

  async upsert(id: string, input: UpsertUserInput): Promise<UserEntity> {
    const email = input.email?.trim().toLowerCase();
    if (!email) throw new BadRequestException("Email is required");
    if (input.username) {
      const norm = input.username.trim().toLowerCase();
      if (!/^[a-z0-9_-]{2,32}$/.test(norm)) {
        throw new BadRequestException("Username must be 2-32 chars (a-z, 0-9, _, -)");
      }
      const existing = await this.users.findByUsername(norm);
      if (existing && existing.id !== id) {
        throw new BadRequestException(`Username @${norm} is already taken`);
      }
    }
    return this.users.upsert(id, { ...input, email });
  }
}
