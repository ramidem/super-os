import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import {
  applicationDefault,
  cert,
  getApps,
  initializeApp,
  type App,
} from 'firebase-admin/app';
import { getFirestore, type Firestore } from 'firebase-admin/firestore';
import { APP_ENV } from '../tokens';
import type { AppEnv } from '../../config/env';

@Injectable()
export class FirebaseService implements OnModuleInit {
  private app?: App;
  private db?: Firestore;

  constructor(@Inject(APP_ENV) private readonly env: AppEnv) {}

  onModuleInit(): void {
    this.ensureInitialized();
  }

  private ensureInitialized(): void {
    if (this.env.databaseDriver !== 'firebase' || this.db) {
      return;
    }

    const existing = getApps()[0];
    if (existing) {
      this.app = existing;
    } else if (
      this.env.firebase.projectId &&
      this.env.firebase.clientEmail &&
      this.env.firebase.privateKey &&
      !this.env.firebase.privateKey.includes('REPLACE_ME')
    ) {
      this.app = initializeApp({
        credential: cert({
          projectId: this.env.firebase.projectId,
          clientEmail: this.env.firebase.clientEmail,
          privateKey: this.env.firebase.privateKey,
        }),
        projectId: this.env.firebase.projectId,
      });
    } else if (this.env.firebase.emulatorHost) {
      this.app = initializeApp({
        projectId: this.env.firebase.projectId ?? 'example-super-os-emulator',
      });
    } else {
      this.app = initializeApp({
        credential: applicationDefault(),
        projectId: this.env.firebase.projectId,
      });
    }

    this.db = getFirestore(this.app);
  }

  get firestore(): Firestore {
    this.ensureInitialized();
    if (!this.db) {
      throw new Error(
        'Firestore is not initialized. Check DATABASE_DRIVER and Firebase env vars.',
      );
    }
    return this.db;
  }
}
