import { Injectable } from "@nestjs/common";
import type { CreateGoalInput, GoalEntity, GoalResult } from "@super-os/contracts";
import { FirebaseService } from "../../database/firebase/firebase.service";
import { FirestoreBaseRepository } from "../../database/firebase/firestore-base.repository";
import type { GoalRepository } from "./goal.repository";

@Injectable()
export class FirestoreGoalRepository
  extends FirestoreBaseRepository<
    GoalEntity,
    CreateGoalInput & { userId: string } & Record<string, unknown>,
    Partial<CreateGoalInput> & Record<string, unknown>
  >
  implements GoalRepository
{
  protected readonly collectionName = "goals";

  constructor(firebase: FirebaseService) {
    super(firebase.firestore);
  }

  protected toEntity(id: string, data: Record<string, unknown>): GoalEntity {
    return {
      id,
      userId: String(data.userId ?? "owner"),
      title: String(data.title ?? ""),
      // Goals saved before multiple tags have a single `tag`.
      tags: ((data.tags ?? [data.tag ?? ""]) as unknown[]).map(String),
      startDate: String(data.startDate ?? ""),
      endDate: String(data.endDate ?? ""),
      result: (data.result as GoalResult | undefined) ?? null,
      createdAt: String(data.createdAt ?? new Date().toISOString()),
      updatedAt: String(data.updatedAt ?? new Date().toISOString()),
    };
  }

  async findAllByUser(userId: string): Promise<GoalEntity[]> {
    const snapshot = await this.collection.where("userId", "==", userId).get();
    return snapshot.docs.map((doc) => this.toEntity(doc.id, doc.data() as Record<string, unknown>));
  }
}
