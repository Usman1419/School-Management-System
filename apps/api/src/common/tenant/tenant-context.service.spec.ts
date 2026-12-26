import { UnauthorizedException } from '@nestjs/common';
import { TenantContextService } from './tenant-context.service';

describe('TenantContextService', () => {
  let service: TenantContextService;

  beforeEach(() => {
    service = new TenantContextService();
  });

  it('returns undefined when no tenant context is active', () => {
    expect(service.getContext()).toBeUndefined();
    expect(service.getTenantId()).toBeUndefined();
  });

  it('throws UnauthorizedException from requireTenantId when context is missing', () => {
    expect(() => service.requireTenantId()).toThrow(UnauthorizedException);
  });

  it('isolates tenant context inside run()', () => {
    const result = service.run(
      { tenantId: 'tenant-123', tenantSlug: 'oakridge', isMock: false },
      () => ({
        id: service.requireTenantId(),
        ctx: service.getContext(),
      }),
    );

    expect(result.id).toBe('tenant-123');
    expect(result.ctx).toEqual({
      tenantId: 'tenant-123',
      tenantSlug: 'oakridge',
      isMock: false,
    });
    expect(service.getContext()).toBeUndefined();
  });
});
