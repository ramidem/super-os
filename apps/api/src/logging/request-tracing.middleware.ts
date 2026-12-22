import { Injectable, type NestMiddleware } from '@nestjs/common';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { AppLoggerService } from './app-logger.service';
import {
  attachRequestIdHeader,
  createRequestContext,
  runWithRequestContext,
} from './request-context';

@Injectable()
export class RequestTracingMiddleware implements NestMiddleware {
  constructor(private readonly logger: AppLoggerService) {}

  use(
    req: IncomingMessage,
    res: ServerResponse,
    next: (error?: unknown) => void,
  ): void {
    const ctx = createRequestContext(req);
    attachRequestIdHeader(res, ctx.requestId);
    const startMs = Date.now();

    runWithRequestContext(ctx, () => {
      res.on('finish', () => {
        const durationMs = Date.now() - startMs;
        const statusCode = res.statusCode;
        const meta = {
          statusCode,
          durationMs,
        };
        const summary = `${ctx.method} ${ctx.path} ${statusCode} ${durationMs}ms`;

        if (ctx.path === '/api/health' && statusCode < 400) {
          this.logger.debug(summary, 'Http', meta);
        } else if (statusCode >= 500) {
          this.logger.error(summary, 'Http', meta);
        } else if (statusCode >= 400) {
          this.logger.warn(summary, 'Http', meta);
        } else {
          this.logger.log(summary, 'Http', meta);
        }
      });

      next();
    });
  }
}
