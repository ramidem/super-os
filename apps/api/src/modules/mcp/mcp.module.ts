import { Module } from "@nestjs/common";
import { CollectionsModule } from "../collections/collections.module";
import { EntriesModule } from "../entries/entries.module";
import { GoalsModule } from "../goals/goals.module";
import { McpKeysModule } from "../mcp-keys/mcp-keys.module";
import { ReviewsModule } from "../reviews/reviews.module";
import { McpAuthGuard } from "./mcp-auth.guard";
import { McpController } from "./mcp.controller";
import { McpService } from "./mcp.service";

@Module({
  imports: [EntriesModule, CollectionsModule, ReviewsModule, GoalsModule, McpKeysModule],
  controllers: [McpController],
  providers: [McpService, McpAuthGuard],
})
export class McpModule {}
