import { BadRequestException, type ArgumentsHost } from "@nestjs/common";
import type { ServerResponse } from "node:http";
import { AllExceptionsFilter } from "./all-exceptions.filter";
import type { AppLoggerService } from "./app-logger.service";
import { runWithRequestContext } from "./request-context";

describe("AllExceptionsFilter", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
    delete process.env.NODE_ENV;
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  const makeHost = () => {
    const res = {
      statusCode: 200,
      headersSent: false,
      setHeader: jest.fn(),
      end: jest.fn(),
    } as unknown as ServerResponse & { end: jest.Mock };
    const host = {
      switchToHttp: () => ({ getResponse: () => res }),
    } as unknown as ArgumentsHost;
    return { host, res };
  };

  it("logs 4xx at warn and returns requestId", () => {
    const logger = { warn: jest.fn(), error: jest.fn() };
    const filter = new AllExceptionsFilter(logger as unknown as AppLoggerService);
    const { host, res } = makeHost();

    runWithRequestContext(
      {
        requestId: "req-400",
        traceId: "a".repeat(32),
        spanId: "b".repeat(16),
        method: "POST",
        path: "/api/tasks",
      },
      () => filter.catch(new BadRequestException("Invalid title"), host),
    );

    expect(logger.warn).toHaveBeenCalledTimes(1);
    expect(res.statusCode).toBe(400);
    expect(JSON.parse(res.end.mock.calls[0][0] as string)).toEqual({
      statusCode: 400,
      message: "Invalid title",
      requestId: "req-400",
    });
  });

  it("logs 5xx at error and hides error details in production", () => {
    process.env.NODE_ENV = "production";
    const logger = { warn: jest.fn(), error: jest.fn() };
    const filter = new AllExceptionsFilter(logger as unknown as AppLoggerService);
    const { host, res } = makeHost();

    runWithRequestContext(
      {
        requestId: "req-500",
        traceId: "c".repeat(32),
        spanId: "d".repeat(16),
        method: "GET",
        path: "/api/tasks",
      },
      () => filter.catch(new Error("sensitive db detail"), host),
    );

    expect(logger.error).toHaveBeenCalledTimes(1);
    expect(res.statusCode).toBe(500);
    expect(JSON.parse(res.end.mock.calls[0][0] as string)).toEqual({
      statusCode: 500,
      message: "Internal server error",
      requestId: "req-500",
    });
  });
});
