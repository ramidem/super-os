import { EventEmitter } from 'node:events';
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { AppLoggerService } from './app-logger.service';
import { getRequestContext } from './request-context';
import { RequestTracingMiddleware } from './request-tracing.middleware';

describe('RequestTracingMiddleware', () => {
  const createLoggerMock = () => ({
    debug: jest.fn(),
    log: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
  });

  const runMiddleware = (
    method: string,
    url: string,
    statusCode: number,
    logger: ReturnType<typeof createLoggerMock>,
  ) => {
    const middleware = new RequestTracingMiddleware(
      logger as unknown as AppLoggerService,
    );
    const req = {
      method,
      url,
      headers: { 'x-request-id': 'req-test' },
    } as unknown as IncomingMessage;
    const emitter = new EventEmitter();
    const res = Object.assign(emitter, {
      statusCode,
      setHeader: jest.fn(),
    }) as unknown as ServerResponse;

    let seenRequestId: string | undefined;
    middleware.use(req, res, () => {
      seenRequestId = getRequestContext()?.requestId;
    });
    emitter.emit('finish');
    return { res, seenRequestId };
  };

  it('logs /api/health 200 at debug level and echoes x-request-id', () => {
    const logger = createLoggerMock();
    const { res, seenRequestId } = runMiddleware('GET', '/api/health', 200, logger);

    expect(seenRequestId).toBe('req-test');
    expect(res.setHeader).toHaveBeenCalledWith('x-request-id', 'req-test');
    expect(logger.debug).toHaveBeenCalledTimes(1);
    expect(logger.log).not.toHaveBeenCalled();
  });

  it('logs normal requests at info, 4xx at warn, and 5xx at error', () => {
    const logger = createLoggerMock();
    runMiddleware('GET', '/api/tasks', 200, logger);
    runMiddleware('GET', '/api/tasks/missing', 404, logger);
    runMiddleware('POST', '/api/tasks', 500, logger);

    expect(logger.log).toHaveBeenCalledTimes(1);
    expect(logger.warn).toHaveBeenCalledTimes(1);
    expect(logger.error).toHaveBeenCalledTimes(1);
  });
});
