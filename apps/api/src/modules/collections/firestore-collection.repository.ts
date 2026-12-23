import { Injectable } from "@nestjs/common";
import type {
  CollectionEntity,
  CollectionFilterRules,
  CreateCollectionInput,
  UpdateCollectionInput,
} from "@super-os/contracts";
import { FirebaseService } from "../../database/firebase/firebase.service";
import { FirestoreBaseRepository } from "../../database/firebase/firestore-base.repository";
import type { CollectionRepository } from "./collection.repository";

@Injectable()
export class FirestoreCollectionRepository
  extends FirestoreBaseRepository<
    CollectionEntity,
    CreateCollectionInput & { userId: string } & Record<string, unknown>,
    UpdateCollectionInput & Record<string, unknown>
  >
  implements CollectionRepository
{
  protected readonly collectionName = "collections";

  constructor(firebase: FirebaseService) {
    super(firebase.firestore);
  }

  protected toEntity(id: string, data: Record<string, unknown>): CollectionEntity {
    return {
      id,
      userId: String(data.userId ?? "owner"),
      title: String(data.title ?? ""),
      note: typeof data.note === "string" ? data.note : null,
      filterRules:
        data.filterRules && typeof data.filterRules === "object"
          ? (data.filterRules as CollectionFilterRules)
          : null,
      entryIds: Array.isArray(data.entryIds)
        ? data.entryIds.filter((e): e is string => typeof e === "string")
        : [],
      createdAt: String(data.createdAt ?? new Date().toISOString()),
      updatedAt: String(data.updatedAt ?? new Date().toISOString()),
    };
  }

  async findAllByUser(userId: string): Promise<CollectionEntity[]> {
    const snapshot = await this.collection.where("userId", "==", userId).get();
    return snapshot.docs.map((doc) => this.toEntity(doc.id, doc.data() as Record<string, unknown>));
  }
}
