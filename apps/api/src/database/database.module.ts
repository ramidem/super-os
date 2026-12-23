import { Global, Module, type DynamicModule } from "@nestjs/common";
import { loadEnv, type AppEnv } from "../config/env";
import { FirebaseService } from "./firebase/firebase.service";
import {
  APP_ENV,
  ATTACHMENT_REPOSITORY,
  COLLECTION_REPOSITORY,
  ENTRY_REPOSITORY,
  GOAL_REPOSITORY,
  MCP_KEY_REPOSITORY,
  REVIEW_REPOSITORY,
  SETTINGS_REPOSITORY,
  USER_REPOSITORY,
} from "./tokens";
import { FirestoreAttachmentRepository } from "../modules/attachments/firestore-attachment.repository";
import { MemoryAttachmentRepository } from "../modules/attachments/memory-attachment.repository";
import { FirestoreCollectionRepository } from "../modules/collections/firestore-collection.repository";
import { MemoryCollectionRepository } from "../modules/collections/memory-collection.repository";
import { FirestoreEntryRepository } from "../modules/entries/firestore-entry.repository";
import { MemoryEntryRepository } from "../modules/entries/memory-entry.repository";
import { FirestoreGoalRepository } from "../modules/goals/firestore-goal.repository";
import { MemoryGoalRepository } from "../modules/goals/memory-goal.repository";
import { FirestoreMcpKeyRepository } from "../modules/mcp-keys/firestore-mcp-key.repository";
import { MemoryMcpKeyRepository } from "../modules/mcp-keys/memory-mcp-key.repository";
import { FirestoreReviewRepository } from "../modules/reviews/firestore-review.repository";
import { MemoryReviewRepository } from "../modules/reviews/memory-review.repository";
import { FirestoreSettingsRepository } from "../modules/settings/firestore-settings.repository";
import { MemorySettingsRepository } from "../modules/settings/memory-settings.repository";
import { FirestoreUserRepository } from "../modules/users/firestore-user.repository";
import { MemoryUserRepository } from "../modules/users/memory-user.repository";

/**
 * Dynamic database module.
 * Swap DATABASE_DRIVER here when introducing a new storage backend
 * (e.g. "postgres", "sqlite", "mongodb") without touching services/controllers.
 */
@Global()
@Module({})
export class DatabaseModule {
  static register(): DynamicModule {
    const env: AppEnv = loadEnv();
    const isMemory = env.databaseDriver === "memory";

    const makeProvider = (
      token: symbol,
      MemoryRepo: new (...args: never[]) => unknown,
      FirestoreRepo: new (firebase: FirebaseService) => unknown,
    ) =>
      isMemory
        ? { provide: token, useClass: MemoryRepo }
        : {
            provide: token,
            useFactory: (firebase: FirebaseService) => new FirestoreRepo(firebase),
            inject: [FirebaseService],
          };

    return {
      module: DatabaseModule,
      providers: [
        { provide: APP_ENV, useValue: env },
        FirebaseService,
        makeProvider(USER_REPOSITORY, MemoryUserRepository, FirestoreUserRepository),
        makeProvider(ENTRY_REPOSITORY, MemoryEntryRepository, FirestoreEntryRepository),
        makeProvider(
          COLLECTION_REPOSITORY,
          MemoryCollectionRepository,
          FirestoreCollectionRepository,
        ),
        makeProvider(GOAL_REPOSITORY, MemoryGoalRepository, FirestoreGoalRepository),
        makeProvider(
          ATTACHMENT_REPOSITORY,
          MemoryAttachmentRepository,
          FirestoreAttachmentRepository,
        ),
        makeProvider(REVIEW_REPOSITORY, MemoryReviewRepository, FirestoreReviewRepository),
        makeProvider(SETTINGS_REPOSITORY, MemorySettingsRepository, FirestoreSettingsRepository),
        makeProvider(MCP_KEY_REPOSITORY, MemoryMcpKeyRepository, FirestoreMcpKeyRepository),
      ],
      exports: [
        APP_ENV,
        FirebaseService,
        USER_REPOSITORY,
        ENTRY_REPOSITORY,
        COLLECTION_REPOSITORY,
        GOAL_REPOSITORY,
        ATTACHMENT_REPOSITORY,
        REVIEW_REPOSITORY,
        SETTINGS_REPOSITORY,
        MCP_KEY_REPOSITORY,
      ],
    };
  }
}
