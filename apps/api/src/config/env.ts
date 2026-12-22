import type { DatabaseDriver } from '@super-os/contracts';

export interface AppEnv {
  port: number;
  corsOrigin: string;
  databaseDriver: DatabaseDriver;
  firebase: {
    projectId?: string;
    clientEmail?: string;
    privateKey?: string;
    emulatorHost?: string;
  };
}

export function loadEnv(): AppEnv {
  const rawDriver = (process.env.DATABASE_DRIVER ?? 'firebase').toLowerCase();
  const databaseDriver: DatabaseDriver =
    rawDriver === 'memory' ? 'memory' : 'firebase';

  return {
    port: Number(process.env.PORT ?? 4000),
    corsOrigin: process.env.CORS_ORIGIN ?? 'http://localhost:3000',
    databaseDriver,
    firebase: {
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
      emulatorHost: process.env.FIRESTORE_EMULATOR_HOST,
    },
  };
}
