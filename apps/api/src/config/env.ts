import type { DatabaseDriver } from '@super-os/contracts';

export interface AppEnv {
  port: number;
  corsOrigins: string[];
  databaseDriver: DatabaseDriver;
  mcpApiToken?: string;
  blockPrivatePings: boolean;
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

  const rawOrigins =
    process.env.CORS_ORIGIN ?? 'http://localhost:3000,http://localhost:3001,http://localhost:3002';
  const corsOrigins = rawOrigins
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  const parsedPort = Number(process.env.PORT ?? 4000);
  const port = Number.isFinite(parsedPort) && parsedPort > 0 ? parsedPort : 4000;
  const mcpApiToken = process.env.MCP_API_TOKEN?.trim() || undefined;
  const blockPrivatePings =
    (process.env.BLOCK_PRIVATE_PINGS ?? 'false').toLowerCase() === 'true';

  return {
    port,
    corsOrigins,
    databaseDriver,
    mcpApiToken,
    blockPrivatePings,
    firebase: {
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
      emulatorHost: process.env.FIRESTORE_EMULATOR_HOST,
    },
  };
}
