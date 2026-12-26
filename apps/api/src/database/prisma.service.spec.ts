import { ConfigService } from '@nestjs/config';
import { PrismaService } from './prisma.service';

describe('PrismaService', () => {
  it('reports configured: false and status: down when DATABASE_URL is absent', async () => {
    const prevUrl = process.env.DATABASE_URL;
    delete process.env.DATABASE_URL;

    const config = new ConfigService({ app: {} });
    const service = new PrismaService(config);

    expect(service.isConfigured()).toBe(false);
    await expect(service.checkHealth()).resolves.toEqual({
      status: 'down',
      configured: false,
    });

    if (prevUrl !== undefined) process.env.DATABASE_URL = prevUrl;
  });

  it('reports status: up with latencyMs when $queryRaw succeeds', async () => {
    const config = new ConfigService({
      app: { databaseUrl: 'postgresql://user:pass@localhost:5432/lms_test' },
    });
    const service = new PrismaService(config);

    jest.spyOn(service, '$queryRaw').mockResolvedValueOnce([{ '?column?': 1 }]);

    const health = await service.checkHealth();
    expect(health.status).toBe('up');
    expect(health.configured).toBe(true);
    expect(typeof health.latencyMs).toBe('number');
    expect(JSON.stringify(health)).not.toContain('postgresql://');
  });

  it('reports status: down without throwing or leaking URL when $queryRaw fails', async () => {
    const config = new ConfigService({
      app: { databaseUrl: 'postgresql://user:pass@localhost:5432/lms_test' },
    });
    const service = new PrismaService(config);

    jest
      .spyOn(service, '$queryRaw')
      .mockRejectedValueOnce(new Error('Connection refused'));

    const health = await service.checkHealth();
    expect(health).toEqual({
      status: 'down',
      configured: true,
    });
  });

  it('calls $disconnect on onModuleDestroy when configured', async () => {
    const config = new ConfigService({
      app: { databaseUrl: 'postgresql://user:pass@localhost:5432/lms_test' },
    });
    const service = new PrismaService(config);
    const disconnectSpy = jest
      .spyOn(service, '$disconnect')
      .mockResolvedValueOnce();

    await service.onModuleDestroy();
    expect(disconnectSpy).toHaveBeenCalledTimes(1);
  });
});
