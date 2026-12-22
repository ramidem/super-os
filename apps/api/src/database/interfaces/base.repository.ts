import type { BaseEntity } from '@super-os/contracts';

export interface BaseRepository<
  T extends BaseEntity,
  TCreate,
  TUpdate,
> {
  findAll(): Promise<T[]>;
  findById(id: string): Promise<T | null>;
  create(input: TCreate): Promise<T>;
  update(id: string, input: TUpdate): Promise<T | null>;
  delete(id: string): Promise<boolean>;
}
