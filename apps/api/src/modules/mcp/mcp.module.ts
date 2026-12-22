import { Module } from '@nestjs/common';
import { McpKeysModule } from '../mcp-keys/mcp-keys.module';
import { PortsModule } from '../ports/ports.module';
import { TasksModule } from '../tasks/tasks.module';
import { McpController } from './mcp.controller';
import { McpService } from './mcp.service';

@Module({
  imports: [TasksModule, PortsModule, McpKeysModule],
  controllers: [McpController],
  providers: [McpService],
})
export class McpModule {}
