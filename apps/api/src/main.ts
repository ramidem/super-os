import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { loadEnv } from './config/env';

async function bootstrap() {
  const env = loadEnv();
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('api');
  app.enableCors({ origin: env.corsOrigins, credentials: true });
  app.enableShutdownHooks();

  await app.listen(env.port);
  console.log(
    `Super OS API listening on http://localhost:${env.port}/api (driver: ${env.databaseDriver})`,
  );
}

bootstrap();
