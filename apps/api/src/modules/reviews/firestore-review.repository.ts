import { Injectable } from "@nestjs/common";
import type { EntryEntity, WeeklyReviewEntity } from "@super-os/contracts";
import { FirebaseService } from "../../database/firebase/firebase.service";
import type { ReviewRepository } from "./review.repository";

@Injectable()
export class FirestoreReviewRepository implements ReviewRepository {
  private readonly collectionName = "reviews";

  constructor(private readonly firebase: FirebaseService) {}

  private get collection() {
    return this.firebase.firestore.collection(this.collectionName);
  }

  private toEntity(id: string, data: Record<string, unknown>): WeeklyReviewEntity {
    return {
      id,
      userId: String(data.userId ?? "owner"),
      week: String(data.week ?? ""),
      savedAt: String(data.savedAt ?? ""),
      wentWell: String(data.wentWell ?? ""),
      wentWrong: String(data.wentWrong ?? ""),
      toImprove: String(data.toImprove ?? ""),
      linkedEntries: Array.isArray(data.linkedEntries) ? (data.linkedEntries as EntryEntity[]) : [],
    };
  }

  async findAllByUser(userId: string): Promise<WeeklyReviewEntity[]> {
    const snap = await this.collection.where("userId", "==", userId).get();
    return snap.docs.map((d) => this.toEntity(d.id, d.data() as Record<string, unknown>));
  }

  async save(review: WeeklyReviewEntity): Promise<WeeklyReviewEntity> {
    await this.collection.doc(review.id).set(review);
    return review;
  }
}
