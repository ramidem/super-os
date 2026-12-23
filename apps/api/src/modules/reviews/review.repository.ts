import type { WeeklyReviewEntity } from "@super-os/contracts";

export interface ReviewRepository {
  findAllByUser(userId: string): Promise<WeeklyReviewEntity[]>;
  save(review: WeeklyReviewEntity): Promise<WeeklyReviewEntity>;
}
