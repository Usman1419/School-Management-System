'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Info } from 'lucide-react';
import { useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { AdminBadge } from '@/components/admin/ui/badge';
import { Button } from '@/components/ui/button';
import type { CreatePlanInput } from '@/features/admin/context/admin-store-context';
import {
  PLAN_FEATURE_CATALOG,
  type Plan,
  type PlanFeatureKey,
  type PlanFeatures,
} from '@/features/admin/data/admin-mock-data';

const limitSchema = z
  .object({
    unlimited: z.boolean(),
    max: z.string().optional(),
  })
  .superRefine((val, ctx) => {
    if (!val.unlimited) {
      const parsed = Number(val.max);
      if (val.max === undefined || val.max.trim() === '' || !Number.isFinite(parsed) || parsed < 0 || !Number.isInteger(parsed)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['max'],
          message: 'Enter a non-negative integer or select Unlimited',
        });
      }
    }
  });

const planFormSchema = z.object({
  name: z.string().trim().min(2, 'Plan name must be at least 2 characters'),
  description: z
    .string()
    .trim()
    .min(10, 'Description must be at least 10 characters'),
  eligibility: z.enum(['School', 'College', 'Both']),
  status: z.enum(['Active', 'Inactive']),
  monthlyPrice: z
    .string()
    .refine(
      (v) => v.trim() !== '' && Number.isFinite(Number(v)) && Number(v) >= 0,
      'Monthly price must be 0 or greater',
    ),
  yearlyPrice: z
    .string()
    .refine(
      (v) => v.trim() !== '' && Number.isFinite(Number(v)) && Number(v) >= 0,
      'Yearly price must be 0 or greater',
    ),
  students: limitSchema,
  teachers: limitSchema,
  staff: limitSchema,
  features: z.record(z.boolean()),
});

type PlanFormValues = z.infer<typeof planFormSchema>;

const DEFAULT_FEATURES: PlanFeatures = {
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
};

interface PlanFormProps {
  initialPlan?: Plan;
  currency: string;
  isPlanNameTaken: (name: string, excludeId?: string) => boolean;
  onSubmitPlan: (input: CreatePlanInput) => void;
  onCancel: () => void;
  submitLabel: string;
}

export function PlanForm({
  initialPlan,
  currency,
  isPlanNameTaken,
  onSubmitPlan,
  onCancel,
  submitLabel,
}: PlanFormProps) {
  const submittedRef = useRef(false);
  const [isLocked, setIsLocked] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<PlanFormValues>({
    resolver: zodResolver(planFormSchema),
    defaultValues: {
      name: initialPlan?.name ?? '',
      description: initialPlan?.description ?? '',
      eligibility: initialPlan?.eligibility ?? 'Both',
      status: initialPlan?.status ?? 'Active',
      monthlyPrice: initialPlan ? String(initialPlan.pricing.monthlyPrice) : '199',
      yearlyPrice: initialPlan ? String(initialPlan.pricing.yearlyPrice) : '1990',
      students: {
        unlimited: initialPlan?.limits.students.unlimited ?? false,
        max:
          initialPlan?.limits.students.max !== null &&
          initialPlan?.limits.students.max !== undefined
            ? String(initialPlan.limits.students.max)
            : '500',
      },
      teachers: {
        unlimited: initialPlan?.limits.teachers.unlimited ?? false,
        max:
          initialPlan?.limits.teachers.max !== null &&
          initialPlan?.limits.teachers.max !== undefined
            ? String(initialPlan.limits.teachers.max)
            : '40',
      },
      staff: {
        unlimited: initialPlan?.limits.staff.unlimited ?? false,
        max:
          initialPlan?.limits.staff.max !== null &&
          initialPlan?.limits.staff.max !== undefined
            ? String(initialPlan.limits.staff.max)
            : '15',
      },
      features: initialPlan?.features ?? DEFAULT_FEATURES,
    },
  });

  const studentsUnlimited = watch('students.unlimited');
  const teachersUnlimited = watch('teachers.unlimited');
  const staffUnlimited = watch('staff.unlimited');
  const featuresState = watch('features');

  function toggleFeature(key: PlanFeatureKey) {
    setValue(`features.${key}`, !featuresState[key], { shouldDirty: true });
  }

  function onSubmit(values: PlanFormValues) {
    if (submittedRef.current) return;
    if (isPlanNameTaken(values.name, initialPlan?.id)) {
      setError('name', {
        type: 'manual',
        message: 'A plan with this name already exists.',
      });
      return;
    }

    submittedRef.current = true;
    setIsLocked(true);

    const normalizedFeatures = { ...DEFAULT_FEATURES };
    for (const item of PLAN_FEATURE_CATALOG) {
      normalizedFeatures[item.key] = Boolean(values.features[item.key]);
    }

    onSubmitPlan({
      name: values.name,
      description: values.description,
      eligibility: values.eligibility,
      status: values.status,
      monthlyPrice: Number(values.monthlyPrice),
      yearlyPrice: Number(values.yearlyPrice),
      limits: {
        students: {
          unlimited: values.students.unlimited,
          max: values.students.unlimited ? null : Number(values.students.max),
        },
        teachers: {
          unlimited: values.teachers.unlimited,
          max: values.teachers.unlimited ? null : Number(values.teachers.max),
        },
        staff: {
          unlimited: values.staff.unlimited,
          max: values.staff.unlimited ? null : Number(values.staff.max),
        },
      },
      features: normalizedFeatures,
    });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
      {/* Basic Information */}
      <section className="rounded-xl border border-border bg-card p-6 shadow-2xs">
        <h3 className="text-sm font-semibold text-foreground">
          1. Basic Information
        </h3>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label
              htmlFor="plan-name"
              className="block text-xs font-medium text-foreground"
            >
              Plan Name *
            </label>
            <input
              id="plan-name"
              {...register('name')}
              placeholder="e.g. Growth"
              className="mt-1.5 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
            />
            {errors.name ? (
              <p className="mt-1 text-xs text-destructive">
                {errors.name.message}
              </p>
            ) : null}
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="plan-desc"
              className="block text-xs font-medium text-foreground"
            >
              Description *
            </label>
            <textarea
              id="plan-desc"
              rows={2}
              {...register('description')}
              placeholder="Describe which Schools or Colleges this plan is designed for..."
              className="mt-1.5 w-full rounded-md border border-border bg-background p-3 text-sm outline-none focus:border-ring"
            />
            {errors.description ? (
              <p className="mt-1 text-xs text-destructive">
                {errors.description.message}
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="plan-eligibility"
              className="block text-xs font-medium text-foreground"
            >
              Institution Eligibility *
            </label>
            <select
              id="plan-eligibility"
              {...register('eligibility')}
              className="mt-1.5 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
            >
              <option value="School">School</option>
              <option value="College">College</option>
              <option value="Both">Both (School &amp; College)</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="plan-status"
              className="block text-xs font-medium text-foreground"
            >
              Status *
            </label>
            <select
              id="plan-status"
              {...register('status')}
              className="mt-1.5 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="rounded-xl border border-border bg-card p-6 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-foreground">2. Pricing</h3>
          <AdminBadge variant="neutral">
            Currency: {currency} (mock platform setting)
          </AdminBadge>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="plan-monthly"
              className="block text-xs font-medium text-foreground"
            >
              Monthly Price ({currency}) *
            </label>
            <input
              id="plan-monthly"
              type="number"
              min={0}
              step="1"
              {...register('monthlyPrice')}
              className="mt-1.5 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
            />
            {errors.monthlyPrice ? (
              <p className="mt-1 text-xs text-destructive">
                {errors.monthlyPrice.message}
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="plan-yearly"
              className="block text-xs font-medium text-foreground"
            >
              Yearly Price ({currency}) *
            </label>
            <input
              id="plan-yearly"
              type="number"
              min={0}
              step="1"
              {...register('yearlyPrice')}
              className="mt-1.5 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
            />
            {errors.yearlyPrice ? (
              <p className="mt-1 text-xs text-destructive">
                {errors.yearlyPrice.message}
              </p>
            ) : null}
          </div>
        </div>
      </section>

      {/* Limits */}
      <section className="rounded-xl border border-border bg-card p-6 shadow-2xs">
        <h3 className="text-sm font-semibold text-foreground">
          3. Capacity Limits
        </h3>
        <p className="mt-0.5 text-xs text-muted-foreground">
          Set numeric caps or enable Unlimited for each resource.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {/* Students */}
          <div className="rounded-lg border border-border p-3">
            <div className="flex items-center justify-between">
              <label
                htmlFor="limit-students"
                className="text-xs font-medium text-foreground"
              >
                Max Students
              </label>
              <label className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                <input
                  type="checkbox"
                  {...register('students.unlimited')}
                  className="h-3.5 w-3.5 accent-zinc-900"
                />
                Unlimited
              </label>
            </div>
            <input
              id="limit-students"
              type="number"
              min={0}
              disabled={studentsUnlimited}
              {...register('students.max')}
              placeholder={studentsUnlimited ? 'Unlimited' : '500'}
              className="mt-2 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring disabled:bg-muted/50 disabled:text-muted-foreground"
            />
            {!studentsUnlimited && errors.students?.max ? (
              <p className="mt-1 text-xs text-destructive">
                {errors.students.max.message}
              </p>
            ) : null}
          </div>

          {/* Teachers */}
          <div className="rounded-lg border border-border p-3">
            <div className="flex items-center justify-between">
              <label
                htmlFor="limit-teachers"
                className="text-xs font-medium text-foreground"
              >
                Max Teachers
              </label>
              <label className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                <input
                  type="checkbox"
                  {...register('teachers.unlimited')}
                  className="h-3.5 w-3.5 accent-zinc-900"
                />
                Unlimited
              </label>
            </div>
            <input
              id="limit-teachers"
              type="number"
              min={0}
              disabled={teachersUnlimited}
              {...register('teachers.max')}
              placeholder={teachersUnlimited ? 'Unlimited' : '40'}
              className="mt-2 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring disabled:bg-muted/50 disabled:text-muted-foreground"
            />
            {!teachersUnlimited && errors.teachers?.max ? (
              <p className="mt-1 text-xs text-destructive">
                {errors.teachers.max.message}
              </p>
            ) : null}
          </div>

          {/* Staff */}
          <div className="rounded-lg border border-border p-3">
            <div className="flex items-center justify-between">
              <label
                htmlFor="limit-staff"
                className="text-xs font-medium text-foreground"
              >
                Max Staff
              </label>
              <label className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                <input
                  type="checkbox"
                  {...register('staff.unlimited')}
                  className="h-3.5 w-3.5 accent-zinc-900"
                />
                Unlimited
              </label>
            </div>
            <input
              id="limit-staff"
              type="number"
              min={0}
              disabled={staffUnlimited}
              {...register('staff.max')}
              placeholder={staffUnlimited ? 'Unlimited' : '15'}
              className="mt-2 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring disabled:bg-muted/50 disabled:text-muted-foreground"
            />
            {!staffUnlimited && errors.staff?.max ? (
              <p className="mt-1 text-xs text-destructive">
                {errors.staff.max.message}
              </p>
            ) : null}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="rounded-xl border border-border bg-card p-6 shadow-2xs">
        <h3 className="text-sm font-semibold text-foreground">
          4. Included Features
        </h3>
        <p className="mt-0.5 text-xs text-muted-foreground">
          Select which LMS capabilities are enabled for this plan.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {PLAN_FEATURE_CATALOG.map((item) => {
            const checked = Boolean(featuresState[item.key]);
            return (
              <label
                key={item.key}
                className="flex cursor-pointer items-start gap-3 rounded-lg border border-border p-3 transition-colors hover:bg-muted/30"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleFeature(item.key)}
                  className="mt-0.5 h-4 w-4 accent-zinc-900"
                />
                <div>
                  <span className="block text-xs font-semibold text-foreground">
                    {item.label}
                  </span>
                  <span className="block text-[11px] text-muted-foreground">
                    {item.description}
                  </span>
                </div>
              </label>
            );
          })}
        </div>
      </section>

      {initialPlan ? (
        <div className="flex items-start gap-2 rounded-lg border border-border bg-muted/40 p-3 text-xs text-muted-foreground">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-foreground" />
          <span>
            Editing this plan updates its template definition only. Existing
            institution subscriptions retain their assigned pricing and limits.
          </span>
        </div>
      ) : null}

      <div className="flex justify-end gap-3">
        <Button variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting || isLocked}>
          {isSubmitting || isLocked ? 'Saving...' : submitLabel}
        </Button>
      </div>
    </form>
  );
}
