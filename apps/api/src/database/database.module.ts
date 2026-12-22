import { Global, Module, type DynamicModule } from '@nestjs/common';
import { loadEnv, type AppEnv } from '../config/env';
import { FirebaseService } from './firebase/firebase.service';
import {
  APP_ENV,
  MCP_KEY_REPOSITORY,
  PORT_REPOSITORY,
  TASK_REPOSITORY,
} from './tokens';
import { FirestoreMcpKeyRepository } from '../modules/mcp-keys/firestore-mcp-key.repository';
import { MemoryMcpKeyRepository } from '../modules/mcp-keys/memory-mcp-key.repository';
import { FirestorePortRepository } from '../modules/ports/firestore-port.repository';
import { MemoryPortRepository } from '../modules/ports/memory-port.repository';
import { FirestoreTaskRepository } from '../modules/tasks/firestore-task.repository';
import { MemoryTaskRepository } from '../modules/tasks/memory-task.repository';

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

    const taskRepoProvider =
      env.databaseDriver === 'memory'
        ? {
            provide: TASK_REPOSITORY,
            useClass: MemoryTaskRepository,
          }
        : {
            provide: TASK_REPOSITORY,
            useFactory: (firebase: FirebaseService) =>
              new FirestoreTaskRepository(firebase),
            inject: [FirebaseService],
          };

    const portRepoProvider =
      env.databaseDriver === 'memory'
        ? {
            provide: PORT_REPOSITORY,
            useClass: MemoryPortRepository,
          }
        : {
            provide: PORT_REPOSITORY,
            useFactory: (firebase: FirebaseService) =>
              new FirestorePortRepository(firebase),
            inject: [FirebaseService],
          };

    const mcpKeyRepoProvider =
      env.databaseDriver === 'memory'
        ? {
            provide: MCP_KEY_REPOSITORY,
            useClass: MemoryMcpKeyRepository,
          }
        : {
            provide: MCP_KEY_REPOSITORY,
            useFactory: (firebase: FirebaseService) =>
              new FirestoreMcpKeyRepository(firebase),
            inject: [FirebaseService],
          };

    return {
      module: DatabaseModule,
      providers: [
        { provide: APP_ENV, useValue: env },
        FirebaseService,
        taskRepoProvider,
        portRepoProvider,
        mcpKeyRepoProvider,
      ],
      exports: [
        APP_ENV,
        FirebaseService,
        TASK_REPOSITORY,
        PORT_REPOSITORY,
        MCP_KEY_REPOSITORY,
      ],
    };
  }
}
