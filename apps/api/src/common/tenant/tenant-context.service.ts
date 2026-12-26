import { Injectable, UnauthorizedException } from '@nestjs/common';
import { AsyncLocalStorage } from 'node:async_hooks';

export interface TenantContextData {
  tenantId: string;
  tenantSlug?: string;
  /**
   * Indicates that this context was populated by the development mock resolver.
   * Mock tenant resolution is strictly for local development, never production security.
   */
  isMock: boolean;
}

/**
 * Request-scoped tenant context backed by AsyncLocalStorage.
 * Services must obtain tenantId from this abstraction rather than client input.
 */
@Injectable()
export class TenantContextService {
  private readonly storage = new AsyncLocalStorage<TenantContextData>();

  run<T>(context: TenantContextData, callback: () => T): T {
    return this.storage.run(context, callback);
  }

  getContext(): TenantContextData | undefined {
    return this.storage.getStore();
  }

  getTenantId(): string | undefined {
    return this.storage.getStore()?.tenantId;
  }

  requireTenantId(): string {
    const tenantId = this.getTenantId();
    if (!tenantId) {
      throw new UnauthorizedException('Tenant context is missing');
    }
    return tenantId;
  }
}
