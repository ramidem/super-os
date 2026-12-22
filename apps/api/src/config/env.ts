import type { DatabaseDriver } from '@super-os/contracts';

export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

const LOG_LEVELS = new Set<LogLevel>(['debug', 'info', 'warn', 'error']);

export interface AppEnv {
  nodeEnv: string;
  logLevel: LogLevel;
  port: number;
  corsOrigins: string[];
  databaseDriver: DatabaseDriver;
  requireAuth: boolean;
  ownerEmail?: string;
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
  const nodeEnv = (process.env.NODE_ENV ?? 'development').trim().toLowerCase();
  const rawLogLevel = (process.env.LOG_LEVEL ?? '').trim().toLowerCase();
  const logLevel: LogLevel = LOG_LEVELS.has(rawLogLevel as LogLevel)
    ? (rawLogLevel as LogLevel)
    : nodeEnv === 'production'
      ? 'info'
      : 'debug';
  const requireAuth =
    (process.env.REQUIRE_AUTH ?? (nodeEnv === 'production' ? 'true' : 'false'))
      .trim()
      .toLowerCase() === 'true';
  const ownerEmail = process.env.OWNER_EMAIL?.trim().toLowerCase() || undefined;
  const mcpApiToken = process.env.MCP_API_TOKEN?.trim() || undefined;
  const blockPrivatePings =
    (process.env.BLOCK_PRIVATE_PINGS ?? 'false').toLowerCase() === 'true';

  return {
    nodeEnv,
    logLevel,
    port,
    corsOrigins,
    databaseDriver,
    requireAuth,
    ownerEmail,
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
