import { Injectable, type LoggerService } from '@nestjs/common';
import { loadEnv, type LogLevel } from '../config/env';
import { getRequestContext } from './request-context';
import { redactString, redactValue } from './redact';

const LEVEL_RANK: Record<LogLevel, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};

const CLOUD_SEVERITY: Record<LogLevel, string> = {
  debug: 'DEBUG',
  info: 'INFO',
  warn: 'WARNING',
  error: 'ERROR',
};

export interface StructuredLogEntry {
  severity: string;
  timestamp: string;
  message: string;
  context?: string;
  traceId?: string;
  spanId?: string;
  requestId?: string;
  method?: string;
  path?: string;
  stack?: string;
  meta?: Record<string, unknown>;
  'logging.googleapis.com/trace'?: string;
}

@Injectable()
export class AppLoggerService implements LoggerService {
  private readonly write: (line: string, level: LogLevel) => void;

  constructor(
    writer?: (line: string, level: LogLevel) => void,
  ) {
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
    if (LEVEL_RANK[level] < LEVEL_RANK[env.logLevel]) {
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
        severity: CLOUD_SEVERITY[level],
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
      `[${CLOUD_SEVERITY[level]}]`,
      context ? `[${context}]` : '',
      reqCtx ? `[${reqCtx.requestId.slice(0, 8)}]` : '',
      text,
      meta ? JSON.stringify(meta) : '',
      stack ? `\n${stack}` : '',
    ].filter(Boolean);
    this.write(parts.join(' '), level);
  }
}
