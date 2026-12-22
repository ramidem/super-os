import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { DatabaseModule } from './database/database.module';
import { HealthModule } from './health/health.module';
import { McpModule } from './modules/mcp/mcp.module';
import { McpKeysModule } from './modules/mcp-keys/mcp-keys.module';
import { PortsModule } from './modules/ports/ports.module';
import { SettingsModule } from './modules/settings/settings.module';
import { TasksModule } from './modules/tasks/tasks.module';

@Module({
  imports: [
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
export class AppModule {}
