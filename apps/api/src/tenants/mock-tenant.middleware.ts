import { Injectable, Logger, NestMiddleware } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NextFunction, Request, Response } from 'express';
import { TenantContextService } from '../common/tenant/tenant-context.service';
import { AppConfig } from '../config/app.config';

/**
 * Development-only mock tenant resolver.
 *
 * IMPORTANT:
 * - Never trust tenantId from request bodies or query parameters.
 * - This middleware is strictly for local development scaffolding before
 *   real authentication and database-backed tenant resolution are added.
 * - Do NOT treat this as production tenant isolation.
 */
@Injectable()
export class MockTenantMiddleware implements NestMiddleware {
  private readonly logger = new Logger(MockTenantMiddleware.name);
  private warnedOnce = false;

  constructor(
    private readonly tenantContext: TenantContextService,
    private readonly configService: ConfigService,
  ) {}

  use(_req: Request, _res: Response, next: NextFunction): void {
    const appCfg = this.configService.get<AppConfig>('app');
    const nodeEnv = appCfg?.nodeEnv ?? 'development';

    if (nodeEnv === 'production') {
      next();
      return;
    }

    if (!this.warnedOnce) {
      this.logger.warn(
        'Using MockTenantMiddleware for development. Replace with authenticated tenant resolution before production.',
      );
      this.warnedOnce = true;
    }

    const tenantId = appCfg?.mockTenantId ?? 'tenant-dev-001';
    const tenantSlug = appCfg?.mockTenantSlug ?? 'demo-academy';

    this.tenantContext.run(
      {
        tenantId,
        tenantSlug,
        isMock: true,
      },
      () => next(),
    );
  }
}
