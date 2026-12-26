import { Module } from '@nestjs/common';
import { MockTenantMiddleware } from './mock-tenant.middleware';

@Module({
  providers: [MockTenantMiddleware],
  exports: [MockTenantMiddleware],
})
export class TenantsModule {}
