import { Injectable } from "@nestjs/common";
import type { UpsertUserInput, UserEntity } from "@super-os/contracts";
import { MemoryBaseRepository } from "../../database/memory/memory-base.repository";
import type { UserRepository } from "./user.repository";

@Injectable()
export class MemoryUserRepository
  extends MemoryBaseRepository<UserEntity, UpsertUserInput, Partial<UpsertUserInput>>
  implements UserRepository
{
  protected buildEntity(
    id: string,
    input: UpsertUserInput,
    timestamps: { createdAt: string; updatedAt: string },
  ): UserEntity {
    const email = input.email.trim().toLowerCase();
    const fallbackUsername = email.split("@")[0] || "user";
    return {
      id: input.id ?? id,
      email,
      username: (input.username ?? fallbackUsername).trim().toLowerCase(),
      name: input.name?.trim() || fallbackUsername,
      ...timestamps,
    };
  }

  async findByEmail(email: string): Promise<UserEntity | null> {
    const norm = email.trim().toLowerCase();
    return Array.from(this.store.values()).find((u) => u.email === norm) ?? null;
  }

  async findByUsername(username: string): Promise<UserEntity | null> {
    const norm = username.trim().toLowerCase();
    return Array.from(this.store.values()).find((u) => u.username === norm) ?? null;
  }

  async upsert(id: string, input: UpsertUserInput): Promise<UserEntity> {
    const existing = this.store.get(id);
    const now = new Date().toISOString();
    if (existing) {
      const next: UserEntity = {
        ...existing,
        email: input.email ? input.email.trim().toLowerCase() : existing.email,
        username: input.username ? input.username.trim().toLowerCase() : existing.username,
        name: input.name ? input.name.trim() : existing.name,
        updatedAt: now,
      };
      this.store.set(id, next);
      return next;
    }
    const entity = this.buildEntity(
      id,
      { ...input, id },
      {
        createdAt: now,
        updatedAt: now,
      },
    );
    this.store.set(id, entity);
    return entity;
  }
}
