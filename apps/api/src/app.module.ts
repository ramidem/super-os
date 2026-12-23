import { Module, type MiddlewareConsumer, type NestModule } from "@nestjs/common";
import { AuthModule } from "./auth/auth.module";
import { DatabaseModule } from "./database/database.module";
import { HealthModule } from "./health/health.module";
import { LoggingModule } from "./logging/logging.module";
import { RequestTracingMiddleware } from "./logging/request-tracing.middleware";
import { AttachmentsModule } from "./modules/attachments/attachments.module";
import { CollectionsModule } from "./modules/collections/collections.module";
import { EntriesModule } from "./modules/entries/entries.module";
import { GoalsModule } from "./modules/goals/goals.module";
import { McpModule } from "./modules/mcp/mcp.module";
import { McpKeysModule } from "./modules/mcp-keys/mcp-keys.module";
import { ReviewsModule } from "./modules/reviews/reviews.module";
import { SettingsModule } from "./modules/settings/settings.module";
import { UsersModule } from "./modules/users/users.module";

@Module({
  imports: [
    LoggingModule,
    AuthModule,
    DatabaseModule.register(),
    HealthModule,
    UsersModule,
    EntriesModule,
    CollectionsModule,
    GoalsModule,
    AttachmentsModule,
    ReviewsModule,
    SettingsModule,
    McpKeysModule,
    McpModule,
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(RequestTracingMiddleware).forRoutes("*");
  }
}
