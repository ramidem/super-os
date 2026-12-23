import { Injectable } from "@nestjs/common";
import type { UpsertUserInput, UserEntity } from "@super-os/contracts";
import { FirebaseService } from "../../database/firebase/firebase.service";
import { FirestoreBaseRepository } from "../../database/firebase/firestore-base.repository";
import type { UserRepository } from "./user.repository";

@Injectable()
export class FirestoreUserRepository
  extends FirestoreBaseRepository<
    UserEntity,
    UpsertUserInput & Record<string, unknown>,
    Partial<UpsertUserInput> & Record<string, unknown>
  >
  implements UserRepository
{
  protected readonly collectionName = "users";

  constructor(firebase: FirebaseService) {
    super(firebase.firestore);
  }

  protected toEntity(id: string, data: Record<string, unknown>): UserEntity {
    return {
      id,
      email: String(data.email ?? ""),
      username: String(data.username ?? ""),
      name: String(data.name ?? ""),
      createdAt: String(data.createdAt ?? new Date().toISOString()),
      updatedAt: String(data.updatedAt ?? new Date().toISOString()),
    };
  }

  async findByEmail(email: string): Promise<UserEntity | null> {
    const snap = await this.collection
      .where("email", "==", email.trim().toLowerCase())
      .limit(1)
      .get();
    if (snap.empty) return null;
    const doc = snap.docs[0];
    return this.toEntity(doc.id, doc.data() as Record<string, unknown>);
  }

  async findByUsername(username: string): Promise<UserEntity | null> {
    const snap = await this.collection
      .where("username", "==", username.trim().toLowerCase())
      .limit(1)
      .get();
    if (snap.empty) return null;
    const doc = snap.docs[0];
    return this.toEntity(doc.id, doc.data() as Record<string, unknown>);
  }

  async upsert(id: string, input: UpsertUserInput): Promise<UserEntity> {
    const ref = this.collection.doc(id);
    const snap = await ref.get();
    const now = new Date().toISOString();
    const email = input.email.trim().toLowerCase();
    const fallbackUsername = email.split("@")[0] || "user";
    if (snap.exists) {
      const existing = this.toEntity(snap.id, snap.data() as Record<string, unknown>);
      const next: UserEntity = {
        ...existing,
        email: input.email ? email : existing.email,
        username: input.username ? input.username.trim().toLowerCase() : existing.username,
        name: input.name ? input.name.trim() : existing.name,
        updatedAt: now,
      };
      await ref.set(next);
      return next;
    }
    const entity: UserEntity = {
      id,
      email,
      username: (input.username ?? fallbackUsername).trim().toLowerCase(),
      name: input.name?.trim() || fallbackUsername,
      createdAt: now,
      updatedAt: now,
    };
    await ref.set(entity);
    return entity;
  }
}
