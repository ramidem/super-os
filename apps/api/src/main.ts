import 'reflect-metadata';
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

  await app.listen(env.port);
  logger.log(
    `Super OS API listening on http://localhost:${env.port}/api (driver: ${env.databaseDriver}, logLevel: ${env.logLevel})`,
    'Bootstrap',
  );
}

bootstrap();
