import {
  Module,
  type MiddlewareConsumer,
  type NestModule,
} from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { DatabaseModule } from './database/database.module';
import { HealthModule } from './health/health.module';
import { LoggingModule } from './logging/logging.module';
import { RequestTracingMiddleware } from './logging/request-tracing.middleware';
import { McpModule } from './modules/mcp/mcp.module';
import { McpKeysModule } from './modules/mcp-keys/mcp-keys.module';
import { PortsModule } from './modules/ports/ports.module';
import { SettingsModule } from './modules/settings/settings.module';
import { TasksModule } from './modules/tasks/tasks.module';

@Module({
  imports: [
    LoggingModule,
    AuthModule,
    DatabaseModule.register(),
    HealthModule,
    PortsModule,
    SettingsModule,
    TasksModule,
    McpKeysModule,
    McpModule,
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(RequestTracingMiddleware).forRoutes('*');
  }
}
