import { BadRequestException, Inject, Injectable } from "@nestjs/common";
import type { PutWeeklyReviewInput, WeeklyReviewEntity } from "@super-os/contracts";
import { REVIEW_REPOSITORY } from "../../database/tokens";
import { EntriesService } from "../entries/entries.service";
import type { ReviewRepository } from "./review.repository";

function isoWeekRange(weekKey: string): { start: string; end: string } {
  const match = /^(\d{4})-W(\d{2})$/.exec(weekKey);
  if (!match) throw new BadRequestException(`Invalid week key: ${weekKey}`);
  const year = Number(match[1]);
  const week = Number(match[2]);
  const jan4 = new Date(Date.UTC(year, 0, 4));
  const jan4Day = jan4.getUTCDay() || 7;
  const mondayW1 = new Date(jan4);
  mondayW1.setUTCDate(jan4.getUTCDate() - (jan4Day - 1));
  const start = new Date(mondayW1);
  start.setUTCDate(mondayW1.getUTCDate() + (week - 1) * 7);
  const end = new Date(start);
  end.setUTCDate(start.getUTCDate() + 6);
  return {
    start: start.toISOString().slice(0, 10),
    end: end.toISOString().slice(0, 10),
  };
}

@Injectable()
export class ReviewsService {
  constructor(
    @Inject(REVIEW_REPOSITORY) private readonly reviews: ReviewRepository,
    private readonly entriesService: EntriesService,
  ) {}

  async list(userId = "owner"): Promise<WeeklyReviewEntity[]> {
    const items = await this.reviews.findAllByUser(userId);
    return items.sort((a, b) => b.week.localeCompare(a.week));
  }

  async put(
    week: string,
    input: PutWeeklyReviewInput,
    userId = "owner",
  ): Promise<WeeklyReviewEntity> {
    const { start, end } = isoWeekRange(week);
    const allEntries = await this.entriesService.findAll(userId);
    const linkedEntries = allEntries.filter((entry) => {
      if (entry.type === "task") {
        const completedDay = entry.completedAt?.slice(0, 10);
        if (completedDay && completedDay >= start && completedDay <= end) {
          return true;
        }
        if (entry.dropped && entry.dropped >= start && entry.dropped <= end) {
          return true;
        }
        const updatedDay = entry.updatedAt.slice(0, 10);
        if ((entry.moved ?? 0) > 0 && updatedDay >= start && updatedDay <= end) {
          return true;
        }
        return false;
      }
      const updatedDay = entry.updatedAt.slice(0, 10);
      return updatedDay >= start && updatedDay <= end;
    });

    const review: WeeklyReviewEntity = {
      id: `${userId}_${week}`,
      userId,
      week,
      savedAt: new Date().toISOString().slice(0, 10),
      wentWell: input.wentWell ?? "",
      wentWrong: input.wentWrong ?? "",
      toImprove: input.toImprove ?? "",
      linkedEntries,
    };

    return this.reviews.save(review);
  }
}
