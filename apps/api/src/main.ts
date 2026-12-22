import 'reflect-metadata';
import { initOtel, shutdownOtel } from './logging/otel';

initOtel();

import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { loadEnv } from './config/env';
import { AppLoggerService } from './logging/app-logger.service';

async function bootstrap() {
  const env = loadEnv();
  const app = await NestFactory.create(AppModule, { bufferLogs: true });
  const logger = app.get(AppLoggerService);
  app.useLogger(logger);

  app.setGlobalPrefix('api');
  app.enableCors({ origin: env.corsOrigins, credentials: true });
  app.enableShutdownHooks();

  const handleShutdown = () => {
    void shutdownOtel();
  };
  process.once('SIGTERM', handleShutdown);
  process.once('SIGINT', handleShutdown);

  await app.listen(env.port);
  logger.log(
    `Super OS API listening on http://localhost:${env.port}/api (driver: ${env.databaseDriver}, logLevel: ${env.logLevel})`,
    'Bootstrap',
  );
}

bootstrap();
