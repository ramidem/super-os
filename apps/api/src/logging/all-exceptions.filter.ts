import {
  Catch,
  HttpException,
  HttpStatus,
  Injectable,
  type ArgumentsHost,
  type ExceptionFilter,
} from '@nestjs/common';
import type { ServerResponse } from 'node:http';
import { loadEnv } from '../config/env';
import { AppLoggerService } from './app-logger.service';
import { getRequestContext } from './request-context';

interface ErrorResponseBody {
  statusCode: number;
  message: string | string[];
  requestId?: string;
}

@Catch()
@Injectable()
export class AllExceptionsFilter implements ExceptionFilter {
  constructor(private readonly logger: AppLoggerService) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const res = ctx.getResponse<ServerResponse>();
    const reqCtx = getRequestContext();
    const env = loadEnv();

    const isHttp = exception instanceof HttpException;
    const statusCode = isHttp
      ? exception.getStatus()
      : HttpStatus.INTERNAL_SERVER_ERROR;

    let message: string | string[] = 'Internal server error';
    if (isHttp) {
      const response = exception.getResponse();
      if (typeof response === 'string') {
        message = response;
      } else if (response && typeof response === 'object' && 'message' in response) {
        const raw = (response as { message?: unknown }).message;
        if (typeof raw === 'string' || Array.isArray(raw)) {
          message = raw as string | string[];
        } else {
          message = exception.message;
        }
      } else {
        message = exception.message;
      }
    } else if (env.nodeEnv !== 'production' && exception instanceof Error) {
      message = exception.message;
    }

    const label = Array.isArray(message) ? message.join(', ') : message;
    if (statusCode >= 500) {
      const stack = exception instanceof Error ? exception.stack : undefined;
      this.logger.error(
        `Unhandled error (${statusCode}): ${label}`,
        stack,
        'Exceptions',
        { statusCode },
      );
    } else {
      this.logger.warn(
        `Request rejected (${statusCode}): ${label}`,
        'Exceptions',
        { statusCode },
      );
    }

    const body: ErrorResponseBody = {
      statusCode,
      message,
      ...(reqCtx?.requestId ? { requestId: reqCtx.requestId } : {}),
    };

    const payload = JSON.stringify(body);
    if (!res.headersSent) {
      res.statusCode = statusCode;
      res.setHeader('content-type', 'application/json; charset=utf-8');
    }
    res.end(payload);
  }
}
