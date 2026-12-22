import { Module } from '@nestjs/common';
import { PortsModule } from '../ports/ports.module';
import { TasksModule } from '../tasks/tasks.module';
import { McpController } from './mcp.controller';
import { McpService } from './mcp.service';

@Module({
  imports: [TasksModule, PortsModule],
  controllers: [McpController],
  providers: [McpService],
})
export class McpModule {}
