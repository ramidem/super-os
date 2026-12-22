import { HealthController } from './health.controller';

describe('HealthController', () => {
  it('returns ok status with configured databaseDriver', () => {
    const controller = new HealthController({
      nodeEnv: 'test',
      logLevel: 'info',
      port: 4000,
      corsOrigins: ['http://localhost:3000'],
      databaseDriver: 'memory',
      requireAuth: false,
      blockPrivatePings: false,
      firebase: {},
    });

    const result = controller.check();
    expect(result.status).toBe('ok');
    expect(result.service).toBe('super-os-api');
    expect(result.databaseDriver).toBe('memory');
    expect(Number.isNaN(Date.parse(result.timestamp))).toBe(false);
  });
});
