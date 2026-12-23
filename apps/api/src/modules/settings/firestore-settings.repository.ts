import { Injectable } from "@nestjs/common";
import { FirebaseService } from "../../database/firebase/firebase.service";
import type { SettingsRepository } from "./settings.repository";

@Injectable()
export class FirestoreSettingsRepository implements SettingsRepository {
  private readonly collectionName = "app_settings";

  constructor(private readonly firebase: FirebaseService) {}

  async getByUser(userId: string): Promise<Record<string, unknown> | null> {
    const snap = await this.firebase.firestore.collection(this.collectionName).doc(userId).get();
    return snap.exists ? ((snap.data() as Record<string, unknown>) ?? {}) : null;
  }

  async saveByUser(userId: string, data: Record<string, unknown>): Promise<void> {
    await this.firebase.firestore.collection(this.collectionName).doc(userId).set(data);
  }
}
