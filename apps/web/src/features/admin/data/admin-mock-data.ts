export type InstitutionType = 'School' | 'College';
export type InstitutionStatus = 'Active' | 'Suspended' | 'Archived';
export type InvitationStatus =
  | 'Invitation Pending'
  | 'Accepted'
  | 'Expired'
  | 'Invalidated';

export interface Invitation {
  id: string;
  token: string;
  email: string;
  status: InvitationStatus;
  sentAt: string;
  expiresAt: string;
}

export function getEffectiveInvitationStatus(
  invitation: Invitation,
): InvitationStatus {
  if (invitation.status !== 'Invitation Pending') {
    return invitation.status;
  }
  const expiresMs = new Date(invitation.expiresAt).getTime();
  if (!Number.isNaN(expiresMs) && expiresMs <= Date.now()) {
    return 'Expired';
  }
  return 'Invitation Pending';
}

export interface InstitutionAdmin {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  status: 'Active' | 'Disabled';
  invitation: Invitation;
}

export type PlanTierName = string;
export type BillingCycle = 'Monthly' | 'Yearly';

/**
 * Temporary mock platform currency setting until Platform Settings is wired to backend.
 */
export const MOCK_PLATFORM_CURRENCY = 'USD';

export type PlanEligibility = 'School' | 'College' | 'Both';
export type PlanStatus = 'Active' | 'Inactive';

export interface PlanPricing {
  monthlyPrice: number;
  yearlyPrice: number;
  currency: string;
}

export interface PlanLimitValue {
  unlimited: boolean;
  max: number | null;
}

export interface PlanLimits {
  students: PlanLimitValue;
  teachers: PlanLimitValue;
  staff: PlanLimitValue;
}

export type PlanFeatureKey =
  | 'studentManagement'
  | 'teacherManagement'
  | 'classSectionManagement'
  | 'attendance'
  | 'timetable'
  | 'examinationsAndResults'
  | 'feesManagement'
  | 'parentAccess'
  | 'reports'
  | 'notifications'
  | 'fileStorage';

export type PlanFeatures = Record<PlanFeatureKey, boolean>;

export const PLAN_FEATURE_CATALOG: {
  key: PlanFeatureKey;
  label: string;
  description: string;
}[] = [
  {
    key: 'studentManagement',
    label: 'Student management',
    description: 'Admissions, student profiles, and enrollment records',
  },
  {
    key: 'teacherManagement',
    label: 'Teacher management',
    description: 'Teacher profiles, assignments, and workload tracking',
  },
  {
    key: 'classSectionManagement',
    label: 'Class and section management',
    description: 'Classes, sections, and academic year structure',
  },
  {
    key: 'attendance',
    label: 'Attendance',
    description: 'Daily student and class attendance tracking',
  },
  {
    key: 'timetable',
    label: 'Timetable',
    description: 'Class schedules and teacher timetable management',
  },
  {
    key: 'examinationsAndResults',
    label: 'Examinations and results',
    description: 'Exam scheduling, grading, and report cards',
  },
  {
    key: 'feesManagement',
    label: 'Fees management',
    description: 'Fee structures, invoices, and payment receipts',
  },
  {
    key: 'parentAccess',
    label: 'Parent access',
    description: 'Parent portal for attendance, fees, and results',
  },
  {
    key: 'reports',
    label: 'Reports',
    description: 'Institution-level academic and operational reports',
  },
  {
    key: 'notifications',
    label: 'Notifications',
    description: 'Automated alerts and announcements',
  },
  {
    key: 'fileStorage',
    label: 'File storage',
    description: 'Learning materials and document storage',
  },
];

export interface Plan {
  id: string;
  name: string;
  description: string;
  eligibility: PlanEligibility;
  status: PlanStatus;
  isPopular?: boolean;
  pricing: PlanPricing;
  limits: PlanLimits;
  features: PlanFeatures;
  createdAt: string;
  updatedAt: string;
}

export interface Subscription {
  id: string;
  planName: PlanTierName;
  billingCycle: BillingCycle;
  price: number;
  maxStudents: number;
  maxTeachers: number;
  status: SubscriptionStatus;
  startDate: string;
  expiryDate: string;
}

export interface InstitutionActivity {
  id: string;
  institutionId: string;
  actor: string;
  action: string;
  details?: string;
  category: 'Onboarding' | 'Status' | 'Invitation' | 'Subscription' | 'Profile';
  timestamp: string;
}

export interface Institution {
  id: string;
  name: string;
  code: string;
  type: InstitutionType;
  email: string;
  phone: string;
  website?: string;
  logoUrl?: string;
  address: string;
  city: string;
  country: string;
  studentsCount: number;
  teachersCount: number;
  planName: PlanTierName;
  subscriptionStatus: SubscriptionStatus;
  status: InstitutionStatus;
  suspensionReason?: string;
  createdAt: string;
  admin: InstitutionAdmin;
  subscription: Subscription;
  activities: InstitutionActivity[];
}

export type PlatformUserRole =
  | 'Super Admin'
  | 'Institution Admin'
  | 'Teacher'
  | 'Accountant'
  | 'Student';

export type UserStatus = 'Active' | 'Inactive' | 'Suspended';

export interface PlatformUser {
  id: string;
  name: string;
  email: string;
  role: PlatformUserRole;
  institutionName: string;
  institutionType: InstitutionType | 'Platform';
  status: UserStatus;
  lastActive: string;
}

export interface SubscriptionPlan {
  id: string;
  name: 'Starter' | 'Growth' | 'Enterprise';
  tagline: string;
  monthlyPrice: number;
  yearlyPrice: number;
  maxStudents: number;
  maxTeachers: number;
  features: string[];
  activeInstitutions: number;
  isPopular?: boolean;
  status: 'Active' | 'Archived';
}

export type SubscriptionStatus = 'Active' | 'Trial' | 'Expiring Soon' | 'Expired';

export interface SubscriptionRecord {
  id: string;
  institutionId: string;
  institutionName: string;
  institutionType: InstitutionType;
  planName: 'Starter' | 'Growth' | 'Enterprise';
  billingCycle: 'Monthly' | 'Yearly';
  amount: number;
  status: SubscriptionStatus;
  startDate: string;
  renewalDate: string;
}

export type PaymentStatus = 'Paid' | 'Pending' | 'Failed' | 'Refunded';

export interface PaymentRecord {
  id: string;
  invoiceNumber: string;
  institutionName: string;
  planName: 'Starter' | 'Growth' | 'Enterprise';
  amount: number;
  method: 'Card' | 'Bank Transfer' | 'Wire';
  status: PaymentStatus;
  paidAt: string;
}

export type ActivitySeverity = 'info' | 'warning' | 'success';

export interface ActivityLogRecord {
  id: string;
  actor: string;
  actorRole: string;
  action: string;
  target: string;
  category: 'Institution' | 'Billing' | 'Security' | 'System';
  severity: ActivitySeverity;
  timestamp: string;
  ipAddress: string;
}

export interface AdminNotificationItem {
  id: string;
  title: string;
  message: string;
  category: 'Billing' | 'Institution' | 'System';
  read: boolean;
  createdAt: string;
}

export interface AnnouncementItem {
  id: string;
  title: string;
  body: string;
  audience: 'All Institutions' | 'Schools Only' | 'Colleges Only';
  status: 'Published' | 'Scheduled' | 'Draft';
  publishedAt: string;
}

export interface MonthlyRegistrationPoint {
  month: string;
  schools: number;
  colleges: number;
}

export interface MonthlyRevenuePoint {
  month: string;
  revenue: number;
}

export const INITIAL_INSTITUTIONS: Institution[] = [
  {
    id: 'inst-01',
    name: 'Oakridge International School',
    code: 'OAK-SCH',
    type: 'School',
    email: 'admin@oakridgeschool.edu',
    phone: '+1 (512) 555-0142',
    website: 'https://oakridgeschool.edu',
    address: '450 Oakridge Parkway',
    city: 'Austin',
    country: 'USA',
    studentsCount: 1240,
    teachersCount: 78,
    planName: 'Enterprise',
    subscriptionStatus: 'Active',
    status: 'Active',
    createdAt: '2026-12-18',
    admin: {
      id: 'adm-01',
      fullName: 'Dr. Rachel Adams',
      email: 'r.adams@oakridgeschool.edu',
      phone: '+1 (512) 555-0190',
      status: 'Active',
      invitation: {
        id: 'inv-01',
        token: 'tok_oak_9821',
        email: 'r.adams@oakridgeschool.edu',
        status: 'Accepted',
        sentAt: '2026-12-18T09:00:00Z',
        expiresAt: '2026-12-19T09:00:00Z',
      },
    },
    subscription: {
      id: 'sub-01',
      planName: 'Enterprise',
      billingCycle: 'Yearly',
      price: 8990,
      maxStudents: 10000,
      maxTeachers: 750,
      status: 'Active',
      startDate: '2026-12-18',
      expiryDate: '2027-12-18',
    },
    activities: [
      {
        id: 'act-oak-1',
        institutionId: 'inst-01',
        actor: 'Alex Morgan',
        action: 'Institution onboarded',
        details: 'Created with Enterprise Yearly plan.',
        category: 'Onboarding',
        timestamp: '2026-12-18 09:00',
      },
      {
        id: 'act-oak-2',
        institutionId: 'inst-01',
        actor: 'Dr. Rachel Adams',
        action: 'Accepted admin invitation',
        details: 'Primary institution admin activated account.',
        category: 'Invitation',
        timestamp: '2026-12-18 11:20',
      },
    ],
  },
  {
    id: 'inst-02',
    name: 'Northbridge Science College',
    code: 'NBC-COL',
    type: 'College',
    email: 'office@northbridgecollege.edu',
    phone: '+1 (617) 555-0188',
    website: 'https://northbridgecollege.edu',
    address: '1200 Beacon Street',
    city: 'Boston',
    country: 'USA',
    studentsCount: 2150,
    teachersCount: 132,
    planName: 'Enterprise',
    subscriptionStatus: 'Active',
    status: 'Active',
    createdAt: '2026-12-14',
    admin: {
      id: 'adm-02',
      fullName: 'Prof. Julian Brooks',
      email: 'j.brooks@northbridgecollege.edu',
      phone: '+1 (617) 555-0199',
      status: 'Active',
      invitation: {
        id: 'inv-02',
        token: 'tok_nbc_4410',
        email: 'j.brooks@northbridgecollege.edu',
        status: 'Accepted',
        sentAt: '2026-12-14T10:15:00Z',
        expiresAt: '2026-12-15T10:15:00Z',
      },
    },
    subscription: {
      id: 'sub-02',
      planName: 'Enterprise',
      billingCycle: 'Monthly',
      price: 899,
      maxStudents: 10000,
      maxTeachers: 750,
      status: 'Active',
      startDate: '2026-12-14',
      expiryDate: '2027-01-14',
    },
    activities: [
      {
        id: 'act-nbc-1',
        institutionId: 'inst-02',
        actor: 'Alex Morgan',
        action: 'Institution onboarded',
        details: 'Created with Enterprise Monthly plan.',
        category: 'Onboarding',
        timestamp: '2026-12-14 10:15',
      },
    ],
  },
  {
    id: 'inst-03',
    name: 'Greenfield High School',
    code: 'GFH-SCH',
    type: 'School',
    email: 'principal@greenfieldhigh.edu',
    phone: '+1 (206) 555-0114',
    website: 'https://greenfieldhigh.edu',
    address: '890 Pinehurst Ave',
    city: 'Seattle',
    country: 'USA',
    studentsCount: 680,
    teachersCount: 44,
    planName: 'Growth',
    subscriptionStatus: 'Expiring Soon',
    status: 'Active',
    createdAt: '2026-12-10',
    admin: {
      id: 'adm-03',
      fullName: 'Claire Bennett',
      email: 'c.bennett@greenfieldhigh.edu',
      status: 'Active',
      invitation: {
        id: 'inv-03',
        token: 'tok_gfh_3301',
        email: 'c.bennett@greenfieldhigh.edu',
        status: 'Invitation Pending',
        sentAt: '2026-12-24T12:00:00Z',
        expiresAt: '2026-12-25T12:00:00Z',
      },
    },
    subscription: {
      id: 'sub-03',
      planName: 'Growth',
      billingCycle: 'Monthly',
      price: 399,
      maxStudents: 2000,
      maxTeachers: 150,
      status: 'Expiring Soon',
      startDate: '2026-11-28',
      expiryDate: '2026-12-28',
    },
    activities: [
      {
        id: 'act-gfh-1',
        institutionId: 'inst-03',
        actor: 'Alex Morgan',
        action: 'Institution onboarded',
        details: 'Growth Monthly plan assigned.',
        category: 'Onboarding',
        timestamp: '2026-12-10 08:30',
      },
    ],
  },
  {
    id: 'inst-04',
    name: 'Crescent Valley College',
    code: 'CVC-COL',
    type: 'College',
    email: 'registrar@crescentvalley.edu',
    phone: '+1 (312) 555-0167',
    address: '215 Lakefront Dr',
    city: 'Chicago',
    country: 'USA',
    studentsCount: 1490,
    teachersCount: 91,
    planName: 'Growth',
    subscriptionStatus: 'Trial',
    status: 'Active',
    createdAt: '2026-12-06',
    admin: {
      id: 'adm-04',
      fullName: 'Dr. Marcus Holloway',
      email: 'm.holloway@crescentvalley.edu',
      status: 'Active',
      invitation: {
        id: 'inv-04',
        token: 'tok_cvc_1120',
        email: 'm.holloway@crescentvalley.edu',
        status: 'Invitation Pending',
        sentAt: '2026-12-24T09:00:00Z',
        expiresAt: '2026-12-25T09:00:00Z',
      },
    },
    subscription: {
      id: 'sub-04',
      planName: 'Growth',
      billingCycle: 'Monthly',
      price: 399,
      maxStudents: 2000,
      maxTeachers: 150,
      status: 'Trial',
      startDate: '2026-12-06',
      expiryDate: '2027-01-05',
    },
    activities: [
      {
        id: 'act-cvc-1',
        institutionId: 'inst-04',
        actor: 'Alex Morgan',
        action: 'Institution onboarded',
        details: '30-day Growth trial started.',
        category: 'Onboarding',
        timestamp: '2026-12-06 14:20',
      },
    ],
  },
  {
    id: 'inst-05',
    name: 'Maple Leaf Academy',
    code: 'MLA-SCH',
    type: 'School',
    email: 'contact@mapleleafacademy.edu',
    phone: '+1 (416) 555-0133',
    address: '74 Queen Street West',
    city: 'Toronto',
    country: 'Canada',
    studentsCount: 420,
    teachersCount: 29,
    planName: 'Starter',
    subscriptionStatus: 'Expired',
    status: 'Suspended',
    suspensionReason: 'Overdue subscription renewal invoice INV-2026-1039.',
    createdAt: '2026-11-22',
    admin: {
      id: 'adm-05',
      fullName: 'Nadia Khan',
      email: 'n.khan@mapleleafacademy.edu',
      status: 'Disabled',
      invitation: {
        id: 'inv-05',
        token: 'tok_mla_7742',
        email: 'n.khan@mapleleafacademy.edu',
        status: 'Accepted',
        sentAt: '2026-11-22T10:00:00Z',
        expiresAt: '2026-11-23T10:00:00Z',
      },
    },
    subscription: {
      id: 'sub-05',
      planName: 'Starter',
      billingCycle: 'Monthly',
      price: 149,
      maxStudents: 500,
      maxTeachers: 40,
      status: 'Expired',
      startDate: '2026-11-01',
      expiryDate: '2026-12-01',
    },
    activities: [
      {
        id: 'act-mla-1',
        institutionId: 'inst-05',
        actor: 'Alex Morgan',
        action: 'Suspended institution',
        details: 'Overdue subscription renewal invoice INV-2026-1039.',
        category: 'Status',
        timestamp: '2026-12-10 16:45',
      },
    ],
  },
  {
    id: 'inst-06',
    name: 'Beacon Commerce College',
    code: 'BCC-COL',
    type: 'College',
    email: 'admin@beaconcollege.edu',
    phone: '+44 20 7946 0921',
    website: 'https://beaconcollege.edu',
    address: '32 Bishopsgate',
    city: 'London',
    country: 'UK',
    studentsCount: 980,
    teachersCount: 62,
    planName: 'Growth',
    subscriptionStatus: 'Active',
    status: 'Active',
    createdAt: '2026-11-15',
    admin: {
      id: 'adm-06',
      fullName: 'Samuel Osei',
      email: 's.osei@beaconcollege.edu',
      status: 'Active',
      invitation: {
        id: 'inv-06',
        token: 'tok_bcc_5512',
        email: 's.osei@beaconcollege.edu',
        status: 'Accepted',
        sentAt: '2026-11-15T09:00:00Z',
        expiresAt: '2026-11-16T09:00:00Z',
      },
    },
    subscription: {
      id: 'sub-06',
      planName: 'Growth',
      billingCycle: 'Yearly',
      price: 3990,
      maxStudents: 2000,
      maxTeachers: 150,
      status: 'Active',
      startDate: '2026-11-15',
      expiryDate: '2027-11-15',
    },
    activities: [
      {
        id: 'act-bcc-1',
        institutionId: 'inst-06',
        actor: 'Alex Morgan',
        action: 'Institution onboarded',
        details: 'Growth Yearly plan activated.',
        category: 'Onboarding',
        timestamp: '2026-11-15 09:00',
      },
    ],
  },
  {
    id: 'inst-07',
    name: 'Summit Preparatory School',
    code: 'SPS-SCH',
    type: 'School',
    email: 'hello@summitprep.edu',
    phone: '+1 (303) 555-0175',
    address: '410 Colfax Ave',
    city: 'Denver',
    country: 'USA',
    studentsCount: 510,
    teachersCount: 35,
    planName: 'Starter',
    subscriptionStatus: 'Expired',
    status: 'Archived',
    suspensionReason: 'Institution migrated to a regional district account.',
    createdAt: '2026-10-29',
    admin: {
      id: 'adm-07',
      fullName: 'Evelyn Carter',
      email: 'e.carter@summitprep.edu',
      status: 'Disabled',
      invitation: {
        id: 'inv-07',
        token: 'tok_sps_2209',
        email: 'e.carter@summitprep.edu',
        status: 'Expired',
        sentAt: '2026-10-29T10:00:00Z',
        expiresAt: '2026-10-30T10:00:00Z',
      },
    },
    subscription: {
      id: 'sub-07',
      planName: 'Starter',
      billingCycle: 'Monthly',
      price: 149,
      maxStudents: 500,
      maxTeachers: 40,
      status: 'Expired',
      startDate: '2026-10-29',
      expiryDate: '2026-11-29',
    },
    activities: [
      {
        id: 'act-sps-1',
        institutionId: 'inst-07',
        actor: 'Alex Morgan',
        action: 'Archived institution',
        details: 'Preserved historical records.',
        category: 'Status',
        timestamp: '2026-12-01 13:10',
      },
    ],
  },
  {
    id: 'inst-08',
    name: 'Horizon Polytechnic College',
    code: 'HPC-COL',
    type: 'College',
    email: 'info@horizonpoly.edu',
    phone: '+44 161 496 0412',
    website: 'https://horizonpoly.edu',
    address: '88 Oxford Road',
    city: 'Manchester',
    country: 'UK',
    studentsCount: 1760,
    teachersCount: 108,
    planName: 'Enterprise',
    subscriptionStatus: 'Active',
    status: 'Active',
    createdAt: '2026-10-12',
    admin: {
      id: 'adm-08',
      fullName: 'Dr. Liam Vance',
      email: 'l.vance@horizonpoly.edu',
      status: 'Active',
      invitation: {
        id: 'inv-08',
        token: 'tok_hpc_8831',
        email: 'l.vance@horizonpoly.edu',
        status: 'Accepted',
        sentAt: '2026-10-12T08:00:00Z',
        expiresAt: '2026-10-13T08:00:00Z',
      },
    },
    subscription: {
      id: 'sub-08',
      planName: 'Enterprise',
      billingCycle: 'Yearly',
      price: 8990,
      maxStudents: 10000,
      maxTeachers: 750,
      status: 'Active',
      startDate: '2026-10-12',
      expiryDate: '2027-10-12',
    },
    activities: [
      {
        id: 'act-hpc-1',
        institutionId: 'inst-08',
        actor: 'Alex Morgan',
        action: 'Institution onboarded',
        details: 'Enterprise Yearly plan activated.',
        category: 'Onboarding',
        timestamp: '2026-10-12 08:00',
      },
    ],
  },
];

export const INITIAL_USERS: PlatformUser[] = [
  {
    id: 'usr-01',
    name: 'Alex Morgan',
    email: 'superadmin@luminalms.io',
    role: 'Super Admin',
    institutionName: 'Lumina Platform',
    institutionType: 'Platform',
    status: 'Active',
    lastActive: '2 mins ago',
  },
  {
    id: 'usr-02',
    name: 'Dr. Rachel Adams',
    email: 'r.adams@oakridgeschool.edu',
    role: 'Institution Admin',
    institutionName: 'Oakridge International School',
    institutionType: 'School',
    status: 'Active',
    lastActive: '18 mins ago',
  },
  {
    id: 'usr-03',
    name: 'Prof. Julian Brooks',
    email: 'j.brooks@northbridgecollege.edu',
    role: 'Institution Admin',
    institutionName: 'Northbridge Science College',
    institutionType: 'College',
    status: 'Active',
    lastActive: '1 hour ago',
  },
  {
    id: 'usr-04',
    name: 'Claire Bennett',
    email: 'c.bennett@greenfieldhigh.edu',
    role: 'Teacher',
    institutionName: 'Greenfield High School',
    institutionType: 'School',
    status: 'Active',
    lastActive: '3 hours ago',
  },
  {
    id: 'usr-05',
    name: 'Samuel Osei',
    email: 's.osei@beaconcollege.edu',
    role: 'Accountant',
    institutionName: 'Beacon Commerce College',
    institutionType: 'College',
    status: 'Inactive',
    lastActive: '3 days ago',
  },
  {
    id: 'usr-06',
    name: 'Nadia Khan',
    email: 'n.khan@mapleleafacademy.edu',
    role: 'Institution Admin',
    institutionName: 'Maple Leaf Academy',
    institutionType: 'School',
    status: 'Suspended',
    lastActive: '12 days ago',
  },
];

export const INITIAL_PLANS: Plan[] = [
  {
    id: 'plan-starter',
    name: 'Starter',
    description:
      'For smaller schools getting started with digital classes and attendance.',
    eligibility: 'School',
    status: 'Active',
    pricing: {
      monthlyPrice: 149,
      yearlyPrice: 1490,
      currency: MOCK_PLATFORM_CURRENCY,
    },
    limits: {
      students: { unlimited: false, max: 500 },
      teachers: { unlimited: false, max: 40 },
      staff: { unlimited: false, max: 15 },
    },
    features: {
      studentManagement: true,
      teacherManagement: true,
      classSectionManagement: true,
      attendance: true,
      timetable: true,
      examinationsAndResults: false,
      feesManagement: false,
      parentAccess: false,
      reports: true,
      notifications: true,
      fileStorage: false,
    },
    createdAt: '2026-08-01',
    updatedAt: '2026-10-15',
  },
  {
    id: 'plan-growth',
    name: 'Growth',
    description:
      'Built for growing schools and multi-section colleges needing exams and fees.',
    eligibility: 'Both',
    status: 'Active',
    isPopular: true,
    pricing: {
      monthlyPrice: 399,
      yearlyPrice: 3990,
      currency: MOCK_PLATFORM_CURRENCY,
    },
    limits: {
      students: { unlimited: false, max: 2000 },
      teachers: { unlimited: false, max: 150 },
      staff: { unlimited: false, max: 50 },
    },
    features: {
      studentManagement: true,
      teacherManagement: true,
      classSectionManagement: true,
      attendance: true,
      timetable: true,
      examinationsAndResults: true,
      feesManagement: true,
      parentAccess: true,
      reports: true,
      notifications: true,
      fileStorage: true,
    },
    createdAt: '2026-08-01',
    updatedAt: '2026-11-20',
  },
  {
    id: 'plan-enterprise',
    name: 'Enterprise',
    description:
      'Full-scale platform controls with unlimited capacity for large institutions.',
    eligibility: 'Both',
    status: 'Active',
    pricing: {
      monthlyPrice: 899,
      yearlyPrice: 8990,
      currency: MOCK_PLATFORM_CURRENCY,
    },
    limits: {
      students: { unlimited: true, max: null },
      teachers: { unlimited: true, max: null },
      staff: { unlimited: true, max: null },
    },
    features: {
      studentManagement: true,
      teacherManagement: true,
      classSectionManagement: true,
      attendance: true,
      timetable: true,
      examinationsAndResults: true,
      feesManagement: true,
      parentAccess: true,
      reports: true,
      notifications: true,
      fileStorage: true,
    },
    createdAt: '2026-08-01',
    updatedAt: '2026-12-01',
  },
  {
    id: 'plan-college-legacy',
    name: 'College Basic (Legacy)',
    description:
      'Legacy tier retained for existing college contracts; inactive for new signups.',
    eligibility: 'College',
    status: 'Inactive',
    pricing: {
      monthlyPrice: 249,
      yearlyPrice: 2490,
      currency: MOCK_PLATFORM_CURRENCY,
    },
    limits: {
      students: { unlimited: false, max: 1000 },
      teachers: { unlimited: false, max: 80 },
      staff: { unlimited: false, max: 25 },
    },
    features: {
      studentManagement: true,
      teacherManagement: true,
      classSectionManagement: true,
      attendance: true,
      timetable: true,
      examinationsAndResults: true,
      feesManagement: false,
      parentAccess: false,
      reports: true,
      notifications: true,
      fileStorage: false,
    },
    createdAt: '2026-07-10',
    updatedAt: '2026-09-30',
  },
];

export const INITIAL_SUBSCRIPTIONS: SubscriptionRecord[] = [
  {
    id: 'sub-01',
    institutionId: 'inst-01',
    institutionName: 'Oakridge International School',
    institutionType: 'School',
    planName: 'Enterprise',
    billingCycle: 'Yearly',
    amount: 8990,
    status: 'Active',
    startDate: '2026-01-15',
    renewalDate: '2027-01-15',
  },
  {
    id: 'sub-02',
    institutionId: 'inst-02',
    institutionName: 'Northbridge Science College',
    institutionType: 'College',
    planName: 'Enterprise',
    billingCycle: 'Monthly',
    amount: 899,
    status: 'Active',
    startDate: '2026-06-01',
    renewalDate: '2027-01-01',
  },
  {
    id: 'sub-03',
    institutionId: 'inst-03',
    institutionName: 'Greenfield High School',
    institutionType: 'School',
    planName: 'Growth',
    billingCycle: 'Monthly',
    amount: 399,
    status: 'Expiring Soon',
    startDate: '2026-05-28',
    renewalDate: '2026-12-28',
  },
  {
    id: 'sub-04',
    institutionId: 'inst-04',
    institutionName: 'Crescent Valley College',
    institutionType: 'College',
    planName: 'Growth',
    billingCycle: 'Monthly',
    amount: 399,
    status: 'Trial',
    startDate: '2026-12-06',
    renewalDate: '2027-01-05',
  },
  {
    id: 'sub-05',
    institutionId: 'inst-05',
    institutionName: 'Maple Leaf Academy',
    institutionType: 'School',
    planName: 'Starter',
    billingCycle: 'Monthly',
    amount: 149,
    status: 'Expired',
    startDate: '2026-04-01',
    renewalDate: '2026-12-01',
  },
];

export const INITIAL_PAYMENTS: PaymentRecord[] = [
  {
    id: 'pay-01',
    invoiceNumber: 'INV-2026-1042',
    institutionName: 'Oakridge International School',
    planName: 'Enterprise',
    amount: 8990,
    method: 'Bank Transfer',
    status: 'Paid',
    paidAt: '2026-12-18',
  },
  {
    id: 'pay-02',
    invoiceNumber: 'INV-2026-1041',
    institutionName: 'Northbridge Science College',
    planName: 'Enterprise',
    amount: 899,
    method: 'Card',
    status: 'Paid',
    paidAt: '2026-12-15',
  },
  {
    id: 'pay-03',
    invoiceNumber: 'INV-2026-1040',
    institutionName: 'Greenfield High School',
    planName: 'Growth',
    amount: 399,
    method: 'Card',
    status: 'Pending',
    paidAt: '2026-12-14',
  },
  {
    id: 'pay-04',
    invoiceNumber: 'INV-2026-1039',
    institutionName: 'Maple Leaf Academy',
    planName: 'Starter',
    amount: 149,
    method: 'Card',
    status: 'Failed',
    paidAt: '2026-12-01',
  },
  {
    id: 'pay-05',
    invoiceNumber: 'INV-2026-1038',
    institutionName: 'Beacon Commerce College',
    planName: 'Growth',
    amount: 399,
    method: 'Wire',
    status: 'Paid',
    paidAt: '2026-11-28',
  },
];

export const INITIAL_ACTIVITY_LOGS: ActivityLogRecord[] = [
  {
    id: 'log-01',
    actor: 'Alex Morgan',
    actorRole: 'Super Admin',
    action: 'Approved institution onboarding',
    target: 'Oakridge International School',
    category: 'Institution',
    severity: 'success',
    timestamp: '2026-12-25 06:15',
    ipAddress: '192.168.10.14',
  },
  {
    id: 'log-02',
    actor: 'Billing System',
    actorRole: 'Automated',
    action: 'Marked subscription expired',
    target: 'Maple Leaf Academy',
    category: 'Billing',
    severity: 'warning',
    timestamp: '2026-12-24 18:40',
    ipAddress: '10.0.4.22',
  },
  {
    id: 'log-03',
    actor: 'Alex Morgan',
    actorRole: 'Super Admin',
    action: 'Suspended institution access',
    target: 'Summit Preparatory School',
    category: 'Security',
    severity: 'warning',
    timestamp: '2026-12-23 14:12',
    ipAddress: '192.168.10.14',
  },
  {
    id: 'log-04',
    actor: 'System Scheduler',
    actorRole: 'Automated',
    action: 'Generated monthly revenue snapshot',
    target: 'Platform Analytics',
    category: 'System',
    severity: 'info',
    timestamp: '2026-12-22 02:00',
    ipAddress: '10.0.1.5',
  },
  {
    id: 'log-05',
    actor: 'Alex Morgan',
    actorRole: 'Super Admin',
    action: 'Updated Growth plan student quota',
    target: 'Growth Plan (2,000 students)',
    category: 'Billing',
    severity: 'info',
    timestamp: '2026-12-20 11:05',
    ipAddress: '192.168.10.14',
  },
];

export const INITIAL_NOTIFICATIONS: AdminNotificationItem[] = [
  {
    id: 'notif-01',
    title: 'New school registration',
    message: 'Oakridge International School completed onboarding on Enterprise.',
    category: 'Institution',
    read: false,
    createdAt: '15 mins ago',
  },
  {
    id: 'notif-02',
    title: 'Failed renewal payment',
    message: 'Maple Leaf Academy invoice INV-2026-1039 failed card authorization.',
    category: 'Billing',
    read: false,
    createdAt: '2 hours ago',
  },
  {
    id: 'notif-03',
    title: 'Subscription expiring soon',
    message: 'Greenfield High School renews in 3 days.',
    category: 'Billing',
    read: true,
    createdAt: 'Yesterday',
  },
  {
    id: 'notif-04',
    title: 'Platform maintenance completed',
    message: 'Scheduled security patch applied with zero downtime.',
    category: 'System',
    read: true,
    createdAt: '3 days ago',
  },
];

export const INITIAL_ANNOUNCEMENTS: AnnouncementItem[] = [
  {
    id: 'ann-01',
    title: 'Winter Term Attendance Export Upgrade',
    body: 'All Schools and Colleges can now export attendance summaries in CSV format.',
    audience: 'All Institutions',
    status: 'Published',
    publishedAt: '2026-12-20',
  },
  {
    id: 'ann-02',
    title: 'Scheduled Billing Maintenance Window',
    body: 'Automated invoice processing will pause for 15 minutes on Jan 2 at 02:00 UTC.',
    audience: 'All Institutions',
    status: 'Scheduled',
    publishedAt: '2027-01-02',
  },
  {
    id: 'ann-03',
    title: 'College Transcript Formatting Beta',
    body: 'Colleges on Growth and Enterprise plans can preview updated transcript templates.',
    audience: 'Colleges Only',
    status: 'Draft',
    publishedAt: '2026-12-24',
  },
];

export const MONTHLY_REGISTRATIONS_MOCK: MonthlyRegistrationPoint[] = [
  { month: 'Jul', schools: 3, colleges: 2 },
  { month: 'Aug', schools: 5, colleges: 3 },
  { month: 'Sep', schools: 7, colleges: 4 },
  { month: 'Oct', schools: 6, colleges: 5 },
  { month: 'Nov', schools: 8, colleges: 4 },
  { month: 'Dec', schools: 9, colleges: 6 },
];

export const MONTHLY_REVENUE_MOCK: MonthlyRevenuePoint[] = [
  { month: 'Jul', revenue: 18400 },
  { month: 'Aug', revenue: 21200 },
  { month: 'Sep', revenue: 24900 },
  { month: 'Oct', revenue: 27600 },
  { month: 'Nov', revenue: 31400 },
  { month: 'Dec', revenue: 36850 },
];
