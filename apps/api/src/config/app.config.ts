import { registerAs } from '@nestjs/config';

export interface AppConfig {
  nodeEnv: string;
  port: number;
  corsOrigins: string[];
  mockTenantId: string;
  mockTenantSlug: string;
  databaseUrl?: string;
}

export default registerAs('app', (): AppConfig => {
  const rawOrigins = process.env.CORS_ORIGIN ?? 'http://localhost:3000';
  const corsOrigins = rawOrigins
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  return {
    nodeEnv: process.env.NODE_ENV ?? 'development',
    port: Number(process.env.PORT ?? 3001),
    corsOrigins,
    mockTenantId: process.env.MOCK_TENANT_ID ?? 'tenant-dev-001',
    mockTenantSlug: process.env.MOCK_TENANT_SLUG ?? 'demo-academy',
    databaseUrl: process.env.DATABASE_URL?.trim() || undefined,
  };
});
