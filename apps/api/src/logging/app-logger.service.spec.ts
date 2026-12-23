import { redactString, redactValue } from "@super-os/contracts";
import { AppLoggerService } from "./app-logger.service";
import { runWithRequestContext } from "./request-context";

describe("AppLoggerService", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
    delete process.env.NODE_ENV;
    delete process.env.LOG_LEVEL;
    delete process.env.FIREBASE_PROJECT_ID;
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  it("redacts secret keys, Bearer tokens, and sos_ keys recursively", () => {
    const clean = redactValue({
      authorization: "Bearer abc.def.ghi",
      cookie: "super_os_session=xyz",
      nested: {
        apiKey: "secret",
        note: "used sos_exampletokenvalue with Bearer xyz123",
      },
    });

    expect(clean).toEqual({
      authorization: "[REDACTED]",
      cookie: "[REDACTED]",
      nested: {
        apiKey: "[REDACTED]",
        note: "used sos_[REDACTED] with Bearer [REDACTED]",
      },
    });
    expect(redactString("Authorization: Bearer secret-value")).toBe(
      "Authorization: Bearer [REDACTED]",
    );
  });

  it("respects LOG_LEVEL filtering", () => {
    process.env.LOG_LEVEL = "warn";
    const lines: string[] = [];
    const logger = new AppLoggerService((line) => lines.push(line));

    logger.debug("hidden debug");
    logger.log("hidden info");
    logger.warn("visible warn");
    logger.error("visible error");

    expect(lines).toHaveLength(2);
    expect(lines[0]).toContain("[WARNING]");
    expect(lines[1]).toContain("[ERROR]");
  });

  it("emits structured JSON with Cloud Logging trace field in production", () => {
    process.env.NODE_ENV = "production";
    process.env.FIREBASE_PROJECT_ID = "example-project";
    const lines: string[] = [];
    const logger = new AppLoggerService((line) => lines.push(line));
    const traceId = "d".repeat(32);

    runWithRequestContext(
      {
        requestId: "req-42",
        traceId,
        spanId: "e".repeat(16),
        method: "GET",
        path: "/api/tasks",
      },
      () => {
        logger.log("Handled request", "Http", {
          statusCode: 200,
          authorization: "Bearer nope",
        });
      },
    );

    const parsed = JSON.parse(lines[0]) as Record<string, unknown>;
    expect(parsed.severity).toBe("INFO");
    expect(parsed.context).toBe("Http");
    expect(parsed.requestId).toBe("req-42");
    expect(parsed.traceId).toBe(traceId);
    expect(parsed["logging.googleapis.com/trace"]).toBe(
      `projects/example-project/traces/${traceId}`,
    );
    expect(parsed.meta).toEqual({
      statusCode: 200,
      authorization: "[REDACTED]",
    });
  });
});
