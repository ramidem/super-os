import { Module } from '@nestjs/common';
import { DatabaseModule } from './database/database.module';
import { HealthModule } from './health/health.module';
import { McpModule } from './modules/mcp/mcp.module';
import { PortsModule } from './modules/ports/ports.module';
import { TasksModule } from './modules/tasks/tasks.module';

@Module({
  imports: [
    DatabaseModule.register(),
    HealthModule,
    PortsModule,
    TasksModule,
    McpModule,
  ],
})
export class AppModule {}
