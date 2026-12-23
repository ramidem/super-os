import { Global, Module } from "@nestjs/common";
import { APP_FILTER } from "@nestjs/core";
import { AllExceptionsFilter } from "./all-exceptions.filter";
import { AppLoggerService } from "./app-logger.service";
import { RequestTracingMiddleware } from "./request-tracing.middleware";

@Global()
@Module({
  providers: [
    AppLoggerService,
    RequestTracingMiddleware,
    {
      provide: APP_FILTER,
      useClass: AllExceptionsFilter,
    },
  ],
  exports: [AppLoggerService],
})
export class LoggingModule {}
