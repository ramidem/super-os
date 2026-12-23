import { randomUUID } from "crypto";
import type { BaseEntity } from "@super-os/contracts";
import type { BaseRepository } from "../interfaces/base.repository";

export abstract class MemoryBaseRepository<
  T extends BaseEntity,
  TCreate,
  TUpdate,
> implements BaseRepository<T, TCreate, TUpdate> {
  protected readonly store = new Map<string, T>();

  protected abstract buildEntity(
    id: string,
    input: TCreate,
    timestamps: { createdAt: string; updatedAt: string },
  ): T;

  async findAll(): Promise<T[]> {
    return Array.from(this.store.values());
  }

  async findById(id: string): Promise<T | null> {
    return this.store.get(id) ?? null;
  }

  async create(input: TCreate): Promise<T> {
    const now = new Date().toISOString();
    const id = randomUUID();
    const entity = this.buildEntity(id, input, {
      createdAt: now,
      updatedAt: now,
    });
    this.store.set(id, entity);
    return entity;
  }

  async update(id: string, input: TUpdate): Promise<T | null> {
    const existing = this.store.get(id);
    if (!existing) return null;
    const updated: T = {
      ...existing,
      ...input,
      id: existing.id,
      createdAt: existing.createdAt,
      updatedAt: new Date().toISOString(),
    };
    this.store.set(id, updated);
    return updated;
  }

  async delete(id: string): Promise<boolean> {
    return this.store.delete(id);
  }
}
