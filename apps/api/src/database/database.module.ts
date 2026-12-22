import { Global, Module, type DynamicModule } from '@nestjs/common';
import { loadEnv, type AppEnv } from '../config/env';
import { FirebaseService } from './firebase/firebase.service';
import { APP_ENV, TASK_REPOSITORY } from './tokens';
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

    return {
      module: DatabaseModule,
      providers: [
        { provide: APP_ENV, useValue: env },
        FirebaseService,
        taskRepoProvider,
      ],
      exports: [APP_ENV, FirebaseService, TASK_REPOSITORY],
    };
  }
}
