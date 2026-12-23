import { Injectable } from "@nestjs/common";
import type { WeeklyReviewEntity } from "@super-os/contracts";
import type { ReviewRepository } from "./review.repository";

@Injectable()
export class MemoryReviewRepository implements ReviewRepository {
  private readonly store = new Map<string, WeeklyReviewEntity>();

  async findAllByUser(userId: string): Promise<WeeklyReviewEntity[]> {
    return Array.from(this.store.values()).filter((r) => r.userId === userId);
  }

  async save(review: WeeklyReviewEntity): Promise<WeeklyReviewEntity> {
    const copy = structuredClone(review);
    this.store.set(review.id, copy);
    return copy;
  }
}
