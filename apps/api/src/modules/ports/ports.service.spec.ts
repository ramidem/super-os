import { BadRequestException, NotFoundException } from '@nestjs/common';
import { MemoryPortRepository } from './memory-port.repository';
import { PortsService } from './ports.service';

describe('PortsService', () => {
  const originalEnv = process.env;
  const originalFetch = global.fetch;

  beforeEach(() => {
    process.env = { ...originalEnv };
    delete process.env.BLOCK_PRIVATE_PINGS;
  });

  afterEach(() => {
    global.fetch = originalFetch;
    process.env = originalEnv;
  });

  it('validates name, URL scheme, expectedStatus, and metadata hosts on create', async () => {
    const service = new PortsService(new MemoryPortRepository());

    await expect(
      service.create({ name: '   ', url: 'https://example.com' }),
    ).rejects.toThrow(BadRequestException);

    await expect(
      service.create({ name: 'Bad', url: 'ftp://example.com' }),
    ).rejects.toThrow(BadRequestException);

    await expect(
      service.create({
        name: 'Bad status',
        url: 'https://example.com',
        expectedStatus: 999,
      }),
    ).rejects.toThrow(BadRequestException);

    await expect(
      service.create({
        name: 'Meta',
        url: 'http://metadata.google.internal/computeMetadata/v1/',
      }),
    ).rejects.toThrow(BadRequestException);

    await expect(
      service.create({
        name: 'Meta IP',
        url: 'http://' + '169' + '.254.169.254/latest/meta-data/',
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('blocks localhost when BLOCK_PRIVATE_PINGS=true', async () => {
    process.env.BLOCK_PRIVATE_PINGS = 'true';
    const service = new PortsService(new MemoryPortRepository());

    await expect(
      service.create({ name: 'Local', url: 'http://localhost:3000/health' }),
    ).rejects.toThrow(BadRequestException);
  });

  it('persists external status updates via update()', async () => {
    const service = new PortsService(new MemoryPortRepository());
    const created = await service.create({
      name: 'Example API',
      url: 'https://example.com/health',
      expectedStatus: 200,
    });

    const checkedAt = '2026-12-22T12:00:00.000Z';
    const updated = await service.update(created.id, {
      lastStatus: 'up',
      lastStatusCode: 200,
      lastLatencyMs: 42,
      lastCheckedAt: checkedAt,
    });

    expect(updated.lastStatus).toBe('up');
    expect(updated.lastStatusCode).toBe(200);
    expect(updated.lastLatencyMs).toBe(42);
    expect(updated.lastCheckedAt).toBe(checkedAt);
  });

  it('falls back from HEAD 405 to GET and writes on state change only', async () => {
    const repo = new MemoryPortRepository();
    const updateSpy = jest.spyOn(repo, 'update');
    const service = new PortsService(repo);

    const created = await service.create({
      name: 'Example API',
      url: 'https://example.com/health',
      expectedStatus: 200,
    });

    const cancelMock = jest.fn().mockResolvedValue(undefined);
    global.fetch = jest
      .fn()
      .mockResolvedValueOnce({ status: 405, body: { cancel: cancelMock } })
      .mockResolvedValueOnce({ status: 200, body: { cancel: cancelMock } })
      .mockResolvedValueOnce({ status: 200, body: { cancel: cancelMock } }) as typeof fetch;

    const first = await service.pingOne(created.id);
    expect(first.lastStatus).toBe('up');
    expect(first.lastStatusCode).toBe(200);
    expect(global.fetch).toHaveBeenCalledTimes(2);
    expect(updateSpy).toHaveBeenCalledTimes(1);

    const second = await service.pingOne(created.id);
    expect(second.lastStatus).toBe('up');
    expect(second.lastStatusCode).toBe(200);
    expect(updateSpy).toHaveBeenCalledTimes(1);
  });

  it('retries once on failure and marks service down when both fail', async () => {
    const service = new PortsService(new MemoryPortRepository());
    const created = await service.create({
      name: 'Flaky',
      url: 'https://example.com/flaky',
    });

    global.fetch = jest
      .fn()
      .mockRejectedValueOnce(new Error('network error'))
      .mockRejectedValueOnce(new Error('timeout')) as typeof fetch;

    const result = await service.pingOne(created.id);
    expect(result.lastStatus).toBe('down');
    expect(result.lastStatusCode).toBeNull();
    expect(global.fetch).toHaveBeenCalledTimes(2);
  });

  it('throws NotFoundException when removing a missing port', async () => {
    const service = new PortsService(new MemoryPortRepository());
    await expect(service.remove('missing')).rejects.toThrow(NotFoundException);
  });
});
