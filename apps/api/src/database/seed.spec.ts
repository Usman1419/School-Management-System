import { PrismaClient, RoleCode, StaffType } from '@prisma/client';
import { seedDatabase } from './seed';

describe('seedDatabase', () => {
  it('refuses to run in production mode', async () => {
    const prevEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = 'production';
    const fakePrisma = {} as PrismaClient;

    await expect(seedDatabase(fakePrisma)).rejects.toThrow(
      'Refusing to run development seed in production mode.',
    );

    process.env.NODE_ENV = prevEnv;
  });

  it('seeds OWNER, PRINCIPAL, TEACHER, PARENT, and STAFF (OFFICE + GUARD) without STUDENT role', async () => {
    const createdRoles: RoleCode[] = [];
    const createdUserRoles: Array<{
      roleId: string;
      tenantId: string | null;
      staffType: StaffType | null;
    }> = [];
    const createdUsers: Array<{ email: string | null; mobile: string | null }> =
      [];

    const mockPrisma = {
      role: {
        upsert: jest.fn(async ({ create }: { create: { code: RoleCode } }) => {
          createdRoles.push(create.code);
          return { id: `role-${create.code}`, code: create.code };
        }),
      },
      tenant: {
        upsert: jest.fn(async () => ({ id: 'tenant-demo', isDemo: true })),
      },
      tenantSettings: {
        upsert: jest.fn(async () => ({ id: 'settings-demo' })),
      },
      user: {
        findFirst: jest.fn(async () => null),
        create: jest.fn(
          async ({
            data,
          }: {
            data: { email: string | null; mobile: string | null };
          }) => {
            createdUsers.push({ email: data.email, mobile: data.mobile });
            return { id: `user-${createdUsers.length}`, ...data };
          },
        ),
      },
      userRole: {
        findFirst: jest.fn(async () => null),
        create: jest.fn(
          async ({
            data,
          }: {
            data: {
              roleId: string;
              tenantId: string | null;
              staffType: StaffType | null;
            };
          }) => {
            createdUserRoles.push(data);
            return { id: `ur-${createdUserRoles.length}`, ...data };
          },
        ),
      },
    } as unknown as PrismaClient;

    await seedDatabase(mockPrisma);

    expect(createdRoles).toEqual([
      RoleCode.OWNER,
      RoleCode.PRINCIPAL,
      RoleCode.TEACHER,
      RoleCode.PARENT,
      RoleCode.STAFF,
    ]);
    expect(createdUsers.some((u) => u.email === null && u.mobile !== null)).toBe(
      true,
    );
    expect(createdUsers.every((u) => u.email !== null || u.mobile !== null)).toBe(
      true,
    );
    expect(
      createdUserRoles.some(
        (ur) =>
          ur.roleId === `role-${RoleCode.STAFF}` &&
          ur.staffType === StaffType.OFFICE,
      ),
    ).toBe(true);
    expect(
      createdUserRoles.some(
        (ur) =>
          ur.roleId === `role-${RoleCode.STAFF}` &&
          ur.staffType === StaffType.GUARD,
      ),
    ).toBe(true);
    expect(
      createdUserRoles.some(
        (ur) => ur.roleId === `role-${RoleCode.OWNER}` && ur.tenantId === null,
      ),
    ).toBe(true);
  });
});
