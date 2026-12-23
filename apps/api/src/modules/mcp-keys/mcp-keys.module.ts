import { Module } from "@nestjs/common";
import { McpKeysController } from "./mcp-keys.controller";
import { McpKeysService } from "./mcp-keys.service";

@Module({
  controllers: [McpKeysController],
  providers: [McpKeysService],
  exports: [McpKeysService],
})
export class McpKeysModule {}
