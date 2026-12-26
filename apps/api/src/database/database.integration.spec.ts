import {
  InstitutionType,
  PrismaClient,
  RoleCode,
  StaffType,
  TenantStatus,
  UserStatus,
} from '@prisma/client';
import { hashDevPassword } from './seed';

const testDbUrl = process.env.TEST_DATABASE_URL?.trim();
const describeIfDb = testDbUrl ? describe : describe.skip;

describeIfDb('Database Integration Tests (Isolated PostgreSQL)', () => {
  let prisma: PrismaClient;

  beforeAll(async () => {
    prisma = new PrismaClient({
      datasources: { db: { url: testDbUrl } },
    });
    await prisma.$connect();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('enforces email/mobile CHECK, active partial unique indexes, soft-delete reuse, OWNER uniqueness, and STAFF subtypes', async () => {
    const suffix = Date.now().toString();
    const tenant = await prisma.tenant.create({
      data: {
        name: `Test School ${suffix}`,
        slug: `test-school-${suffix}`,
        code: `TS-${suffix}`,
        type: InstitutionType.SCHOOL,
        status: TenantStatus.ACTIVE,
        isDemo: true,
      },
    });

    const principalRole = await prisma.role.upsert({
      where: { code: RoleCode.PRINCIPAL },
      update: {},
      create: { code: RoleCode.PRINCIPAL, name: 'School Principal' },
    });
    const ownerRole = await prisma.role.upsert({
      where: { code: RoleCode.OWNER },
      update: {},
      create: { code: RoleCode.OWNER, name: 'Platform Owner' },
    });
    const staffRole = await prisma.role.upsert({
      where: { code: RoleCode.STAFF },
      update: {},
      create: { code: RoleCode.STAFF, name: 'School Staff' },
    });

    // Rejects user with neither email nor mobile (User_email_or_mobile_check)
    await expect(
      prisma.user.create({
        data: {
          email: null,
          mobile: null,
          fullName: 'Invalid No Identifier',
          passwordHash: hashDevPassword('TestPass!123'),
        },
      }),
    ).rejects.toThrow();

    // Mobile-only user allowed (e.g. auto-onboarded parent or guard)
    const mobileOnly = `+92300${suffix.slice(-7)}`;
    const guardUser = await prisma.user.create({
      data: {
        email: null,
        mobile: mobileOnly,
        fullName: 'Test Guard',
        passwordHash: hashDevPassword('TestPass!123'),
        status: UserStatus.ACTIVE,
      },
    });

    // Duplicate active mobile rejected
    await expect(
      prisma.user.create({
        data: {
          email: null,
          mobile: mobileOnly,
          fullName: 'Duplicate Mobile',
          passwordHash: hashDevPassword('TestPass!123'),
        },
      }),
    ).rejects.toThrow();

    // Soft-deleted user allows identifier reuse
    await prisma.user.update({
      where: { id: guardUser.id },
      data: { deletedAt: new Date() },
    });
    const reusedMobileUser = await prisma.user.create({
      data: {
        email: null,
        mobile: mobileOnly,
        fullName: 'Reused Mobile User',
        passwordHash: hashDevPassword('TestPass!123'),
      },
    });

    // STAFF role assignment with GUARD subtype
    const guardAssignment = await prisma.userRole.create({
      data: {
        userId: reusedMobileUser.id,
        roleId: staffRole.id,
        tenantId: tenant.id,
        staffType: StaffType.GUARD,
      },
    });
    expect(guardAssignment.staffType).toBe(StaffType.GUARD);

    // Global OWNER role uniqueness when tenantId IS NULL
    const ownerEmail = `owner.${suffix}@test.local`;
    const ownerUser = await prisma.user.create({
      data: {
        email: ownerEmail,
        mobile: null,
        fullName: 'Test Owner',
        passwordHash: hashDevPassword('TestPass!123'),
      },
    });
    await prisma.userRole.create({
      data: {
        userId: ownerUser.id,
        roleId: ownerRole.id,
        tenantId: null,
      },
    });
    await expect(
      prisma.userRole.create({
        data: {
          userId: ownerUser.id,
          roleId: ownerRole.id,
          tenantId: null,
        },
      }),
    ).rejects.toThrow();

    // Invalid tenantId FK rejected
    await expect(
      prisma.userRole.create({
        data: {
          userId: reusedMobileUser.id,
          roleId: principalRole.id,
          tenantId: 'non-existent-tenant-id',
        },
      }),
    ).rejects.toThrow();

    // Clean up test records
    await prisma.userRole.deleteMany({
      where: { userId: { in: [guardUser.id, reusedMobileUser.id, ownerUser.id] } },
    });
    await prisma.user.deleteMany({
      where: { id: { in: [guardUser.id, reusedMobileUser.id, ownerUser.id] } },
    });
    await prisma.tenant.delete({ where: { id: tenant.id } });
  });
});
