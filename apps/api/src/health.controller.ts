import {
  Controller,
  Get,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TenantContextService } from './common/tenant/tenant-context.service';
import { AppConfig } from './config/app.config';
import {
  type DatabaseHealthStatus,
  PrismaService,
} from './database/prisma.service';

export interface HealthCheckResponse {
  status: 'ok' | 'degraded';
  timestamp: string;
  environment: string;
  tenant: {
    resolved: boolean;
    isMock: boolean;
  };
  database: DatabaseHealthStatus;
}

@Controller('health')
export class HealthController {
  constructor(
    private readonly configService: ConfigService,
    private readonly tenantContext: TenantContextService,
    private readonly prismaService: PrismaService,
  ) {}

  @Get()
  async check(): Promise<HealthCheckResponse> {
    const appCfg = this.configService.get<AppConfig>('app');
    const tenant = this.tenantContext.getContext();
    const database = await this.prismaService.checkHealth();

    return {
      status: database.status === 'up' ? 'ok' : 'degraded',
      timestamp: new Date().toISOString(),
      environment: appCfg?.nodeEnv ?? 'development',
      tenant: {
        resolved: Boolean(tenant?.tenantId),
        isMock: Boolean(tenant?.isMock),
      },
      database,
    };
  }

  @Get('ready')
  async ready(): Promise<HealthCheckResponse> {
    const payload = await this.check();
    if (payload.database.status !== 'up') {
      throw new ServiceUnavailableException({
        status: 'degraded',
        message: 'Database is not ready',
        database: payload.database,
      });
    }
    return payload;
  }
}
