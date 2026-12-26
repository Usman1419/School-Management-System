'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  INITIAL_INSTITUTIONS,
  INITIAL_PLANS,
  INITIAL_USERS,
  MOCK_PLATFORM_CURRENCY,
  type BillingCycle,
  type Institution,
  type InstitutionActivity,
  type InstitutionType,
  type Plan,
  type PlanEligibility,
  type PlanFeatures,
  type PlanLimits,
  type PlanStatus,
  type PlanTierName,
} from '@/features/admin/data/admin-mock-data';

export interface CreateInstitutionInput {
  name: string;
  type: InstitutionType;
  code: string;
  email: string;
  phone: string;
  website?: string;
  logoUrl?: string;
  address: string;
  city: string;
  country: string;
  adminFullName: string;
  adminEmail: string;
  adminPhone?: string;
  planName: PlanTierName;
  billingCycle: BillingCycle;
  startDate: string;
  expiryDate: string;
  customPrice?: number;
  customMaxStudents?: number;
  customMaxTeachers?: number;
}

export interface UpdateInstitutionInput {
  name: string;
  type: InstitutionType;
  code: string;
  email: string;
  phone: string;
  website?: string;
  logoUrl?: string;
  address: string;
  city: string;
  country: string;
}

export interface ChangePlanInput {
  planName: PlanTierName;
  billingCycle: BillingCycle;
  price: number;
  maxStudents: number;
  maxTeachers: number;
}

export interface CreatePlanInput {
  name: string;
  description: string;
  eligibility: PlanEligibility;
  status: PlanStatus;
  monthlyPrice: number;
  yearlyPrice: number;
  limits: PlanLimits;
  features: PlanFeatures;
}

export type UpdatePlanInput = CreatePlanInput;

interface AdminStoreContextValue {
  hydrated: boolean;
  institutions: Institution[];
  plans: Plan[];
  platformCurrency: string;
  getInstitutionById: (id: string) => Institution | undefined;
  getPlanById: (id: string) => Plan | undefined;
  isCodeTaken: (code: string, excludeId?: string) => boolean;
  isAdminEmailTaken: (email: string, excludeInstitutionId?: string) => boolean;
  isPlanNameTaken: (name: string, excludeId?: string) => boolean;
  getAssignedInstitutionsForPlan: (plan: Plan) => Institution[];
  createInstitution: (input: CreateInstitutionInput) => Institution;
  updateInstitution: (id: string, input: UpdateInstitutionInput) => void;
  resendAdminInvitation: (id: string) => void;
  toggleAdminAccountStatus: (id: string) => void;
  changeSubscriptionPlan: (id: string, input: ChangePlanInput) => void;
  extendSubscription: (id: string, days: number) => void;
  suspendInstitution: (id: string, reason: string) => void;
  reactivateInstitution: (id: string) => void;
  archiveInstitution: (id: string) => void;
  createPlan: (input: CreatePlanInput) => Plan;
  updatePlan: (id: string, input: UpdatePlanInput) => void;
  togglePlanStatus: (id: string) => void;
  duplicatePlan: (id: string, newName?: string) => Plan | undefined;
}

const AdminStoreContext = createContext<AdminStoreContextValue | null>(null);

const STORAGE_KEY = 'lms_super_admin_store_v1';

function isValidRecord(val: unknown): val is Record<string, unknown> {
  return typeof val === 'object' && val !== null && !Array.isArray(val);
}

function sanitizeInstitutions(raw: unknown): Institution[] | null {
  if (!Array.isArray(raw)) return null;
  const seenIds = new Set<string>();
  const valid: Institution[] = [];
  for (const item of raw) {
    if (!isValidRecord(item)) continue;
    if (
      typeof item.id !== 'string' ||
      !item.id ||
      typeof item.name !== 'string' ||
      typeof item.code !== 'string' ||
      typeof item.status !== 'string' ||
      !isValidRecord(item.admin) ||
      !isValidRecord(item.subscription) ||
      !Array.isArray(item.activities)
    ) {
      continue;
    }
    if (seenIds.has(item.id)) continue;
    seenIds.add(item.id);
    valid.push(item as unknown as Institution);
  }
  return valid.length > 0 ? valid : null;
}

function sanitizePlans(raw: unknown): Plan[] | null {
  if (!Array.isArray(raw)) return null;
  const seenIds = new Set<string>();
  const valid: Plan[] = [];
  for (const item of raw) {
    if (!isValidRecord(item)) continue;
    if (
      typeof item.id !== 'string' ||
      !item.id ||
      typeof item.name !== 'string' ||
      typeof item.status !== 'string' ||
      !isValidRecord(item.pricing) ||
      !isValidRecord(item.limits) ||
      !isValidRecord(item.features)
    ) {
      continue;
    }
    if (seenIds.has(item.id)) continue;
    seenIds.add(item.id);
    valid.push(item as unknown as Plan);
  }
  return valid.length > 0 ? valid : null;
}

function formatTimestamp(date: Date): string {
  return date.toISOString().slice(0, 16).replace('T', ' ');
}

function addHoursIso(date: Date, hours: number): string {
  return new Date(date.getTime() + hours * 60 * 60 * 1000).toISOString();
}

function addDaysToDateStr(dateStr: string, days: number): string {
  const base = new Date(`${dateStr}T00:00:00Z`);
  if (Number.isNaN(base.getTime())) {
    return new Date(Date.now() + days * 86400000).toISOString().slice(0, 10);
  }
  base.setUTCDate(base.getUTCDate() + days);
  return base.toISOString().slice(0, 10);
}

function resolvePlanDefaults(
  plansList: Plan[],
  planName: PlanTierName,
  billingCycle: BillingCycle,
  customPrice?: number,
  customMaxStudents?: number,
  customMaxTeachers?: number,
) {
  if (planName === 'Custom') {
    return {
      price: customPrice ?? 499,
      maxStudents: customMaxStudents ?? 1000,
      maxTeachers: customMaxTeachers ?? 80,
    };
  }
  const found = plansList.find((p) => p.name === planName);
  return {
    price:
      billingCycle === 'Monthly'
        ? (found?.pricing.monthlyPrice ?? 399)
        : (found?.pricing.yearlyPrice ?? 3990),
    maxStudents: found?.limits.students.unlimited
      ? 10000
      : (found?.limits.students.max ?? 2000),
    maxTeachers: found?.limits.teachers.unlimited
      ? 750
      : (found?.limits.teachers.max ?? 150),
  };
}

export function AdminStoreProvider({ children }: { children: ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [institutions, setInstitutions] =
    useState<Institution[]>(INITIAL_INSTITUTIONS);
  const [plans, setPlans] = useState<Plan[]>(INITIAL_PLANS);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as unknown;
        if (isValidRecord(parsed)) {
          const restoredInstitutions = sanitizeInstitutions(
            parsed.institutions,
          );
          const restoredPlans = sanitizePlans(parsed.plans);
          if (restoredInstitutions) setInstitutions(restoredInstitutions);
          if (restoredPlans) setPlans(restoredPlans);
        }
      }
    } catch {
      // Ignore malformed or inaccessible localStorage and fall back to initial mock data.
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          version: 1,
          institutions,
          plans,
        }),
      );
    } catch {
      // Ignore storage quota or restricted-environment errors.
    }
  }, [hydrated, institutions, plans]);

  const getInstitutionById = useCallback(
    (id: string) => institutions.find((item) => item.id === id),
    [institutions],
  );

  const getPlanById = useCallback(
    (id: string) => plans.find((item) => item.id === id),
    [plans],
  );

  const isPlanNameTaken = useCallback(
    (name: string, excludeId?: string) => {
      const normalized = name.trim().toLowerCase();
      return plans.some(
        (p) => p.id !== excludeId && p.name.trim().toLowerCase() === normalized,
      );
    },
    [plans],
  );

  const getAssignedInstitutionsForPlan = useCallback(
    (plan: Plan) =>
      institutions.filter(
        (inst) =>
          inst.subscription.planName.toLowerCase() === plan.name.toLowerCase(),
      ),
    [institutions],
  );

  const isCodeTaken = useCallback(
    (code: string, excludeId?: string) => {
      const normalized = code.trim().toLowerCase();
      return institutions.some(
        (inst) =>
          inst.id !== excludeId && inst.code.trim().toLowerCase() === normalized,
      );
    },
    [institutions],
  );

  const isAdminEmailTaken = useCallback(
    (email: string, excludeInstitutionId?: string) => {
      const normalized = email.trim().toLowerCase();
      const existsInUsers = INITIAL_USERS.some(
        (u) => u.email.trim().toLowerCase() === normalized,
      );
      const existsInInstitutions = institutions.some(
        (inst) =>
          inst.id !== excludeInstitutionId &&
          inst.admin.email.trim().toLowerCase() === normalized,
      );
      return existsInUsers || existsInInstitutions;
    },
    [institutions],
  );

  const createInstitution = useCallback(
    (input: CreateInstitutionInput): Institution => {
      const now = new Date();
      const id = `inst-${Date.now()}`;
      const defaults = resolvePlanDefaults(
        plans,
        input.planName,
        input.billingCycle,
        input.customPrice,
        input.customMaxStudents,
        input.customMaxTeachers,
      );

      const newInst: Institution = {
        id,
        name: input.name.trim(),
        code: input.code.trim().toUpperCase(),
        type: input.type,
        email: input.email.trim(),
        phone: input.phone.trim(),
        website: input.website?.trim() || undefined,
        logoUrl: input.logoUrl,
        address: input.address.trim(),
        city: input.city.trim(),
        country: input.country.trim(),
        studentsCount: 0,
        teachersCount: 0,
        planName: input.planName,
        subscriptionStatus: 'Active',
        status: 'Active',
        createdAt: now.toISOString().slice(0, 10),
        admin: {
          id: `adm-${Date.now()}`,
          fullName: input.adminFullName.trim(),
          email: input.adminEmail.trim(),
          phone: input.adminPhone?.trim() || undefined,
          status: 'Active',
          invitation: {
            id: `inv-${Date.now()}`,
            token: `tok_${Math.random().toString(36).slice(2, 10)}`,
            email: input.adminEmail.trim(),
            status: 'Invitation Pending',
            sentAt: now.toISOString(),
            expiresAt: addHoursIso(now, 24),
          },
        },
        subscription: {
          id: `sub-${Date.now()}`,
          planName: input.planName,
          billingCycle: input.billingCycle,
          price: defaults.price,
          maxStudents: defaults.maxStudents,
          maxTeachers: defaults.maxTeachers,
          status: 'Active',
          startDate: input.startDate,
          expiryDate: input.expiryDate,
        },
        activities: [
          {
            id: `act-${Date.now()}-1`,
            institutionId: id,
            actor: 'Alex Morgan (Super Admin)',
            action: 'Institution onboarded',
            details: `Activated ${input.type} with ${input.planName} (${input.billingCycle}) plan.`,
            category: 'Onboarding',
            timestamp: formatTimestamp(now),
          },
          {
            id: `act-${Date.now()}-2`,
            institutionId: id,
            actor: 'Invitation Service (Simulated)',
            action: 'Admin invitation generated',
            details: `24-hour invitation prepared for ${input.adminEmail.trim()}.`,
            category: 'Invitation',
            timestamp: formatTimestamp(now),
          },
        ],
      };

      setInstitutions((prev) => [newInst, ...prev]);
      return newInst;
    },
    [plans],
  );

  const appendActivity = (
    inst: Institution,
    entry: Omit<InstitutionActivity, 'id' | 'institutionId' | 'timestamp'>,
  ): InstitutionActivity[] => [
    {
      id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      institutionId: inst.id,
      timestamp: formatTimestamp(new Date()),
      ...entry,
    },
    ...inst.activities,
  ];

  const updateInstitution = useCallback(
    (id: string, input: UpdateInstitutionInput) => {
      setInstitutions((prev) =>
        prev.map((inst) => {
          if (inst.id !== id) return inst;
          return {
            ...inst,
            name: input.name.trim(),
            type: input.type,
            code: input.code.trim().toUpperCase(),
            email: input.email.trim(),
            phone: input.phone.trim(),
            website: input.website?.trim() || undefined,
            logoUrl: input.logoUrl,
            address: input.address.trim(),
            city: input.city.trim(),
            country: input.country.trim(),
            activities: appendActivity(inst, {
              actor: 'Alex Morgan (Super Admin)',
              action: 'Updated institution information',
              details: `${input.name.trim()} (${input.type}) profile updated.`,
              category: 'Profile',
            }),
          };
        }),
      );
    },
    [],
  );

  const resendAdminInvitation = useCallback((id: string) => {
    const now = new Date();
    setInstitutions((prev) =>
      prev.map((inst) => {
        if (inst.id !== id) return inst;
        const previousToken = inst.admin.invitation.token;
        return {
          ...inst,
          admin: {
            ...inst.admin,
            invitation: {
              id: `inv-${Date.now()}`,
              token: `tok_${Math.random().toString(36).slice(2, 10)}`,
              email: inst.admin.email,
              status: 'Invitation Pending',
              sentAt: now.toISOString(),
              expiresAt: addHoursIso(now, 24),
            },
          },
          activities: appendActivity(inst, {
            actor: 'Alex Morgan (Super Admin)',
            action: 'Resent admin invitation (simulated)',
            details: `Invalidated previous token (${previousToken}) and issued new 24h invitation for ${inst.admin.email}.`,
            category: 'Invitation',
          }),
        };
      }),
    );
  }, []);

  const toggleAdminAccountStatus = useCallback((id: string) => {
    setInstitutions((prev) =>
      prev.map((inst) => {
        if (inst.id !== id) return inst;
        const nextStatus =
          inst.admin.status === 'Active' ? 'Disabled' : 'Active';
        return {
          ...inst,
          admin: {
            ...inst.admin,
            status: nextStatus,
          },
          activities: appendActivity(inst, {
            actor: 'Alex Morgan (Super Admin)',
            action: `Admin account ${nextStatus.toLowerCase()}`,
            details: `${inst.admin.fullName} (${inst.admin.email}) marked ${nextStatus}.`,
            category: 'Status',
          }),
        };
      }),
    );
  }, []);

  const changeSubscriptionPlan = useCallback(
    (id: string, input: ChangePlanInput) => {
      setInstitutions((prev) =>
        prev.map((inst) => {
          if (inst.id !== id) return inst;
          return {
            ...inst,
            planName: input.planName,
            subscription: {
              ...inst.subscription,
              planName: input.planName,
              billingCycle: input.billingCycle,
              price: input.price,
              maxStudents: input.maxStudents,
              maxTeachers: input.maxTeachers,
            },
            activities: appendActivity(inst, {
              actor: 'Alex Morgan (Super Admin)',
              action: 'Changed subscription plan',
              details: `Switched to ${input.planName} (${input.billingCycle}) at $${input.price}.`,
              category: 'Subscription',
            }),
          };
        }),
      );
    },
    [],
  );

  const extendSubscription = useCallback((id: string, days: number) => {
    setInstitutions((prev) =>
      prev.map((inst) => {
        if (inst.id !== id) return inst;
        const nextExpiry = addDaysToDateStr(inst.subscription.expiryDate, days);
        return {
          ...inst,
          subscriptionStatus: 'Active',
          subscription: {
            ...inst.subscription,
            status: 'Active',
            expiryDate: nextExpiry,
          },
          activities: appendActivity(inst, {
            actor: 'Alex Morgan (Super Admin)',
            action: 'Extended subscription',
            details: `Extended expiry by ${days} days to ${nextExpiry}.`,
            category: 'Subscription',
          }),
        };
      }),
    );
  }, []);

  const suspendInstitution = useCallback((id: string, reason: string) => {
    const trimmed = reason.trim();
    if (!trimmed) return;
    setInstitutions((prev) =>
      prev.map((inst) => {
        if (inst.id !== id || inst.status === 'Suspended') return inst;
        return {
          ...inst,
          status: 'Suspended',
          suspensionReason: trimmed,
          activities: appendActivity(inst, {
            actor: 'Alex Morgan (Super Admin)',
            action: 'Suspended institution',
            details: `Reason: ${trimmed}`,
            category: 'Status',
          }),
        };
      }),
    );
  }, []);

  const reactivateInstitution = useCallback((id: string) => {
    setInstitutions((prev) =>
      prev.map((inst) => {
        if (inst.id !== id) return inst;
        return {
          ...inst,
          status: 'Active',
          suspensionReason: undefined,
          activities: appendActivity(inst, {
            actor: 'Alex Morgan (Super Admin)',
            action: 'Reactivated institution',
            details:
              'Institution restored to Active. Individually disabled user accounts remain unchanged.',
            category: 'Status',
          }),
        };
      }),
    );
  }, []);

  const archiveInstitution = useCallback((id: string) => {
    setInstitutions((prev) =>
      prev.map((inst) => {
        if (inst.id !== id) return inst;
        return {
          ...inst,
          status: 'Archived',
          activities: appendActivity(inst, {
            actor: 'Alex Morgan (Super Admin)',
            action: 'Archived institution',
            details: 'Institution archived with all historical data preserved.',
            category: 'Status',
          }),
        };
      }),
    );
  }, []);

  /**
   * Plan management actions.
   * Existing institution subscriptions hold their own snapshot/override fields
   * and are intentionally NOT mutated when a plan is edited or deactivated.
   */
  const createPlan = useCallback((input: CreatePlanInput): Plan => {
    const today = new Date().toISOString().slice(0, 10);
    const created: Plan = {
      id: `plan-${Date.now()}`,
      name: input.name.trim(),
      description: input.description.trim(),
      eligibility: input.eligibility,
      status: input.status,
      pricing: {
        monthlyPrice: input.monthlyPrice,
        yearlyPrice: input.yearlyPrice,
        currency: MOCK_PLATFORM_CURRENCY,
      },
      limits: {
        students: { ...input.limits.students },
        teachers: { ...input.limits.teachers },
        staff: { ...input.limits.staff },
      },
      features: { ...input.features },
      createdAt: today,
      updatedAt: today,
    };
    setPlans((prev) => [created, ...prev]);
    return created;
  }, []);

  const updatePlan = useCallback((id: string, input: UpdatePlanInput) => {
    const today = new Date().toISOString().slice(0, 10);
    setPlans((prev) =>
      prev.map((plan) => {
        if (plan.id !== id) return plan;
        return {
          ...plan,
          name: input.name.trim(),
          description: input.description.trim(),
          eligibility: input.eligibility,
          status: input.status,
          pricing: {
            ...plan.pricing,
            monthlyPrice: input.monthlyPrice,
            yearlyPrice: input.yearlyPrice,
          },
          limits: {
            students: { ...input.limits.students },
            teachers: { ...input.limits.teachers },
            staff: { ...input.limits.staff },
          },
          features: { ...input.features },
          updatedAt: today,
        };
      }),
    );
  }, []);

  const togglePlanStatus = useCallback((id: string) => {
    const today = new Date().toISOString().slice(0, 10);
    setPlans((prev) =>
      prev.map((plan) =>
        plan.id === id
          ? {
              ...plan,
              status: plan.status === 'Active' ? 'Inactive' : 'Active',
              updatedAt: today,
            }
          : plan,
      ),
    );
  }, []);

  const duplicatePlan = useCallback(
    (id: string, newName?: string): Plan | undefined => {
      const source = plans.find((p) => p.id === id);
      if (!source) return undefined;
      const today = new Date().toISOString().slice(0, 10);
      const copyName = (newName?.trim() || `${source.name} (Copy)`).trim();
      const uniqueId = `plan-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const duplicated: Plan = {
        ...source,
        id: uniqueId,
        name: copyName,
        isPopular: false,
        status: 'Inactive',
        pricing: { ...source.pricing },
        limits: {
          students: { ...source.limits.students },
          teachers: { ...source.limits.teachers },
          staff: { ...source.limits.staff },
        },
        features: { ...source.features },
        createdAt: today,
        updatedAt: today,
      };
      setPlans((prev) => [duplicated, ...prev]);
      return duplicated;
    },
    [plans],
  );

  const value = useMemo<AdminStoreContextValue>(
    () => ({
      hydrated,
      institutions,
      plans,
      platformCurrency: MOCK_PLATFORM_CURRENCY,
      getInstitutionById,
      getPlanById,
      isCodeTaken,
      isAdminEmailTaken,
      isPlanNameTaken,
      getAssignedInstitutionsForPlan,
      createInstitution,
      updateInstitution,
      resendAdminInvitation,
      toggleAdminAccountStatus,
      changeSubscriptionPlan,
      extendSubscription,
      suspendInstitution,
      reactivateInstitution,
      archiveInstitution,
      createPlan,
      updatePlan,
      togglePlanStatus,
      duplicatePlan,
    }),
    [
      hydrated,
      institutions,
      plans,
      getInstitutionById,
      getPlanById,
      isCodeTaken,
      isAdminEmailTaken,
      isPlanNameTaken,
      getAssignedInstitutionsForPlan,
      createInstitution,
      updateInstitution,
      resendAdminInvitation,
      toggleAdminAccountStatus,
      changeSubscriptionPlan,
      extendSubscription,
      suspendInstitution,
      reactivateInstitution,
      archiveInstitution,
      createPlan,
      updatePlan,
      togglePlanStatus,
      duplicatePlan,
    ],
  );

  return (
    <AdminStoreContext.Provider value={value}>
      {children}
    </AdminStoreContext.Provider>
  );
}

export function useAdminStore(): AdminStoreContextValue {
  const ctx = useContext(AdminStoreContext);
  if (!ctx) {
    throw new Error('useAdminStore must be used within AdminStoreProvider');
  }
  return ctx;
}
