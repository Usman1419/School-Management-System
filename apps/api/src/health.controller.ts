import { Controller, Get } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TenantContextService } from './common/tenant/tenant-context.service';
import { AppConfig } from './config/app.config';

export interface HealthCheckResponse {
  status: 'ok';
  timestamp: string;
  environment: string;
  tenant: {
    resolved: boolean;
    isMock: boolean;
  };
}

@Controller('health')
export class HealthController {
  constructor(
    private readonly configService: ConfigService,
    private readonly tenantContext: TenantContextService,
  ) {}

  @Get()
  check(): HealthCheckResponse {
    const appCfg = this.configService.get<AppConfig>('app');
    const tenant = this.tenantContext.getContext();

    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      environment: appCfg?.nodeEnv ?? 'development',
      tenant: {
        resolved: Boolean(tenant?.tenantId),
        isMock: Boolean(tenant?.isMock),
      },
    };
  }
}
