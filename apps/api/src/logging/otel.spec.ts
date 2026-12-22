import { initOtel, isOtelEnabled, shutdownOtel } from './otel';

describe('otel', () => {
  afterEach(async () => {
    await shutdownOtel();
  });

  it('stays disabled by default', () => {
    expect(isOtelEnabled({})).toBe(false);
    expect(initOtel({})).toBe(false);
  });

  it('enables when OTEL_ENABLED=true or OTLP endpoint is set', () => {
    expect(isOtelEnabled({ OTEL_ENABLED: 'true' })).toBe(true);
    expect(
      isOtelEnabled({ OTEL_EXPORTER_OTLP_ENDPOINT: 'https://example.com/otlp' }),
    ).toBe(true);
  });

  it('respects explicit OTEL_ENABLED=false even when endpoint is set', () => {
    expect(
      isOtelEnabled({
        OTEL_ENABLED: 'false',
        OTEL_EXPORTER_OTLP_ENDPOINT: 'https://example.com/otlp',
      }),
    ).toBe(false);
  });
});
