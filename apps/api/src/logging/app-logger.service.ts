import { Inject, Injectable, Optional, type LoggerService } from '@nestjs/common';
import {
  LOG_CLOUD_SEVERITY,
  formatLogPrefix,
  redactString,
  redactValue,
  shouldLogLevel,
  type LogLevel,
  type StructuredLogEntry,
} from '@super-os/contracts';
import { loadEnv } from '../config/env';
import { getRequestContext } from './request-context';

export type { StructuredLogEntry };
export const LOG_WRITER = Symbol('LOG_WRITER');
export type LogWriter = (line: string, level: LogLevel) => void;

@Injectable()
export class AppLoggerService implements LoggerService {
  private readonly write: LogWriter;

  constructor(@Optional() @Inject(LOG_WRITER) writer?: LogWriter) {
    this.write =
      writer ??
      ((line, level) => {
        if (level === 'error' || level === 'warn') {
          process.stderr.write(`${line}\n`);
        } else {
          process.stdout.write(`${line}\n`);
        }
      });
  }

  debug(message: unknown, ...optionalParams: unknown[]): void {
    this.emit('debug', message, optionalParams);
  }

  log(message: unknown, ...optionalParams: unknown[]): void {
    this.emit('info', message, optionalParams);
  }

  info(message: unknown, ...optionalParams: unknown[]): void {
    this.emit('info', message, optionalParams);
  }

  warn(message: unknown, ...optionalParams: unknown[]): void {
    this.emit('warn', message, optionalParams);
  }

  error(message: unknown, ...optionalParams: unknown[]): void {
    this.emit('error', message, optionalParams);
  }

  verbose(message: unknown, ...optionalParams: unknown[]): void {
    this.emit('debug', message, optionalParams);
  }

  fatal(message: unknown, ...optionalParams: unknown[]): void {
    this.emit('error', message, optionalParams);
  }

  private emit(
    level: LogLevel,
    message: unknown,
    optionalParams: unknown[],
  ): void {
    const env = loadEnv();
    if (!shouldLogLevel(level, env.logLevel)) {
      return;
    }

    let context: string | undefined;
    let stack: string | undefined;
    let meta: Record<string, unknown> | undefined;

    for (const param of optionalParams) {
      if (typeof param === 'string') {
        if (level === 'error' && !stack && param.includes('\n')) {
          stack = redactString(param);
        } else if (!context) {
          context = param;
        }
      } else if (param && typeof param === 'object') {
        meta = {
          ...(meta ?? {}),
          ...(redactValue(param) as Record<string, unknown>),
        };
      }
    }

    const reqCtx = getRequestContext();
    const text =
      typeof message === 'string'
        ? redactString(message)
        : JSON.stringify(redactValue(message));

    if (env.nodeEnv === 'production') {
      const entry: StructuredLogEntry = {
        severity: LOG_CLOUD_SEVERITY[level],
        timestamp: new Date().toISOString(),
        message: text,
        ...(context ? { context } : {}),
        ...(reqCtx
          ? {
              traceId: reqCtx.traceId,
              spanId: reqCtx.spanId,
              requestId: reqCtx.requestId,
              method: reqCtx.method,
              path: reqCtx.path,
            }
          : {}),
        ...(reqCtx && env.firebase.projectId
          ? {
              'logging.googleapis.com/trace': `projects/${env.firebase.projectId}/traces/${reqCtx.traceId}`,
            }
          : {}),
        ...(stack ? { stack } : {}),
        ...(meta ? { meta } : {}),
      };
      this.write(JSON.stringify(entry), level);
      return;
    }

    const parts = [
      formatLogPrefix(level, {
        scope: context,
        requestId: reqCtx?.requestId,
      }),
      text,
      meta ? JSON.stringify(meta) : '',
      stack ? `\n${stack}` : '',
    ].filter(Boolean);
    this.write(parts.join(' '), level);
  }
}
