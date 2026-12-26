import {
  InstitutionType,
  PrismaClient,
  RoleCode,
  StaffType,
  SubscriptionStatus,
  TenantStatus,
  UserStatus,
} from '@prisma/client';
import { randomBytes, scryptSync } from 'node:crypto';

export function hashDevPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');
  const derived = scryptSync(password, salt, 64).toString('hex');
  return `scrypt:${salt}:${derived}`;
}

export async function seedDatabase(prisma: PrismaClient): Promise<void> {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Refusing to run development seed in production mode.');
  }

  const roles: Array<{ code: RoleCode; name: string; description: string }> = [
    {
      code: RoleCode.OWNER,
      name: 'Platform Owner',
      description: 'SaaS Super Admin with platform-wide control.',
    },
    {
      code: RoleCode.PRINCIPAL,
      name: 'School Principal',
      description: 'School Administrator managing a single institution.',
    },
    {
      code: RoleCode.TEACHER,
      name: 'Teacher',
      description: 'Teaching staff scoped to assigned classes and subjects.',
    },
    {
      code: RoleCode.PARENT,
      name: 'Parent',
      description: 'Parent or guardian linked to enrolled students.',
    },
    {
      code: RoleCode.STAFF,
      name: 'School Staff',
      description: 'Non-teaching operational staff (OFFICE or GUARD subtype).',
    },
  ];

  const roleRecords = new Map<RoleCode, string>();
  for (const r of roles) {
    const upserted = await prisma.role.upsert({
      where: { code: r.code },
      update: { name: r.name, description: r.description },
      create: r,
    });
    roleRecords.set(r.code, upserted.id);
  }

  const tenant = await prisma.tenant.upsert({
    where: { slug: 'demo-public-school' },
    update: { isDemo: true },
    create: {
      name: 'Demo Public School',
      slug: 'demo-public-school',
      code: 'DPS-KPR',
      type: InstitutionType.SCHOOL,
      status: TenantStatus.ACTIVE,
      subscriptionStatus: SubscriptionStatus.ACTIVE,
      isDemo: true,
      email: 'info@demopublicschool.local',
      city: 'Khanpur',
      country: 'Pakistan',
    },
  });

  await prisma.tenantSettings.upsert({
    where: { tenantId: tenant.id },
    update: {},
    create: {
      tenantId: tenant.id,
      academicYear: '2026-2027',
      workingDays: 'Monday - Saturday',
      schoolStartTime: '08:00',
      schoolEndTime: '13:30',
      attendanceCutoffTime: '08:30',
      timezone: 'Asia/Karachi',
    },
  });

  // Development-only credentials (never use in production)
  const devPasswordHash = hashDevPassword('DevPass!2026');

  const seedUsers: Array<{
    email: string | null;
    mobile: string | null;
    fullName: string;
    role: RoleCode;
    staffType?: StaffType;
    tenantId: string | null;
  }> = [
    {
      email: 'owner@lms-platform.local',
      mobile: null,
      fullName: 'Platform Owner (Dev)',
      role: RoleCode.OWNER,
      tenantId: null,
    },
    {
      email: 'principal@demopublicschool.local',
      mobile: '+923001000001',
      fullName: 'Principal (Dev)',
      role: RoleCode.PRINCIPAL,
      tenantId: tenant.id,
    },
    {
      email: 'teacher@demopublicschool.local',
      mobile: '+923001000002',
      fullName: 'Sadia Qureshi (Dev)',
      role: RoleCode.TEACHER,
      tenantId: tenant.id,
    },
    {
      email: null,
      mobile: '+923001000003',
      fullName: 'Tariq Mahmood (Dev Parent)',
      role: RoleCode.PARENT,
      tenantId: tenant.id,
    },
    {
      email: 'office@demopublicschool.local',
      mobile: '+923001000004',
      fullName: 'Imran Ali (Dev Office Staff)',
      role: RoleCode.STAFF,
      staffType: StaffType.OFFICE,
      tenantId: tenant.id,
    },
    {
      email: null,
      mobile: '+923001000005',
      fullName: 'Rashid Khan (Dev Gate Guard)',
      role: RoleCode.STAFF,
      staffType: StaffType.GUARD,
      tenantId: tenant.id,
    },
  ];

  for (const u of seedUsers) {
    let user = await prisma.user.findFirst({
      where: {
        deletedAt: null,
        ...(u.email ? { email: u.email } : { mobile: u.mobile }),
      },
    });

    if (!user) {
      user = await prisma.user.create({
        data: {
          email: u.email,
          mobile: u.mobile,
          fullName: u.fullName,
          passwordHash: devPasswordHash,
          status: UserStatus.ACTIVE,
        },
      });
    }

    const roleId = roleRecords.get(u.role);
    if (!roleId) continue;

    const existingAssignment = await prisma.userRole.findFirst({
      where: {
        userId: user.id,
        roleId,
        tenantId: u.tenantId,
      },
    });

    if (!existingAssignment) {
      await prisma.userRole.create({
        data: {
          userId: user.id,
          roleId,
          tenantId: u.tenantId,
          staffType: u.staffType ?? null,
          isActive: true,
        },
      });
    }
  }
}

async function main(): Promise<void> {
  const prisma = new PrismaClient();
  try {
    await seedDatabase(prisma);
  } finally {
    await prisma.$disconnect();
  }
}

if (require.main === module) {
  void main().catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  });
}
