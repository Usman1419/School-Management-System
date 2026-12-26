'use client';

import {
  ArrowLeft,
  Building2,
  Check,
  Copy,
  Info,
  Pencil,
  Power,
  X,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { AdminBadge, type BadgeVariant } from '@/components/admin/ui/badge';
import { ModalDialog } from '@/components/admin/ui/modal-dialog';
import { EmptyState } from '@/components/shared/empty-state';
import { ErrorState } from '@/components/shared/error-state';
import { LoadingState } from '@/components/shared/loading-state';
import { Button } from '@/components/ui/button';
import { useAdminStore } from '@/features/admin/context/admin-store-context';
import {
  PLAN_FEATURE_CATALOG,
  type PlanLimitValue,
  type PlanStatus,
} from '@/features/admin/data/admin-mock-data';
import {
  DuplicatePlanDialog,
  TogglePlanStatusDialog,
} from './plan-action-dialogs';
import { PlanForm } from './plan-form';

const STATUS_VARIANTS: Record<PlanStatus, BadgeVariant> = {
  Active: 'success',
  Inactive: 'neutral',
};

function formatLimit(limit: PlanLimitValue): string {
  return limit.unlimited ? 'Unlimited' : (limit.max ?? 0).toLocaleString();
}

export function PlanDetailsView({ id }: { id: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialEdit = searchParams.get('edit') === '1';

  const {
    hydrated,
    getPlanById,
    getAssignedInstitutionsForPlan,
    platformCurrency,
    isPlanNameTaken,
    updatePlan,
  } = useAdminStore();

  const plan = getPlanById(id);

  const [editOpen, setEditOpen] = useState(initialEdit);
  const [toggleOpen, setToggleOpen] = useState(false);
  const [duplicateOpen, setDuplicateOpen] = useState(false);

  if (!hydrated && !plan) {
    return <LoadingState message="Loading plan details..." />;
  }

  if (!plan) {
    return (
      <div className="space-y-4">
        <Link href="/admin/plans">
          <Button variant="outline" size="sm">
            <ArrowLeft className="h-4 w-4" />
            Back to Plans
          </Button>
        </Link>
        <ErrorState
          title="Plan not found"
          description={`No subscription plan exists with ID "${id}". Select an existing plan from the Plans list.`}
        />
      </div>
    );
  }

  const assignedInstitutions = getAssignedInstitutionsForPlan(plan);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
              {plan.name}
            </h2>
            <AdminBadge variant={STATUS_VARIANTS[plan.status]}>
              {plan.status}
            </AdminBadge>
            <AdminBadge variant="neutral">
              Eligibility: {plan.eligibility}
            </AdminBadge>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            {plan.description}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Created {plan.createdAt} · Last updated {plan.updatedAt}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link href="/admin/plans">
            <Button variant="outline" size="sm">
              <ArrowLeft className="h-3.5 w-3.5" />
              Back
            </Button>
          </Link>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setEditOpen(true)}
          >
            <Pencil className="h-3.5 w-3.5" />
            Edit
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setDuplicateOpen(true)}
          >
            <Copy className="h-3.5 w-3.5" />
            Duplicate
          </Button>
          <Button
            variant={plan.status === 'Active' ? 'outline' : 'default'}
            size="sm"
            onClick={() => setToggleOpen(true)}
          >
            <Power className="h-3.5 w-3.5" />
            {plan.status === 'Active' ? 'Deactivate' : 'Activate'}
          </Button>
        </div>
      </div>

      {plan.status === 'Inactive' ? (
        <div
          role="status"
          className="flex items-start gap-2 rounded-xl border border-border bg-muted/40 p-4 text-xs text-muted-foreground"
        >
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-foreground" />
          <span>
            This plan is <strong className="text-foreground">Inactive</strong>{' '}
            and cannot be selected for new institution subscriptions or plan
            changes. Existing assigned subscriptions remain unaffected.
          </span>
        </div>
      ) : null}

      {/* Pricing & Limits */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-border bg-card p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-foreground">Pricing</h3>
            <AdminBadge variant="neutral">
              {plan.pricing.currency}
            </AdminBadge>
          </div>
          <dl className="mt-4 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <dt className="text-muted-foreground">Monthly Price</dt>
              <dd className="text-base font-semibold tabular-nums text-foreground">
                ${plan.pricing.monthlyPrice.toLocaleString()}
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-muted-foreground">Yearly Price</dt>
              <dd className="text-base font-semibold tabular-nums text-foreground">
                ${plan.pricing.yearlyPrice.toLocaleString()}
              </dd>
            </div>
          </dl>
        </div>

        <div className="rounded-xl border border-border bg-card p-5 shadow-2xs">
          <h3 className="text-sm font-semibold text-foreground">
            Capacity Limits
          </h3>
          <dl className="mt-4 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <dt className="text-muted-foreground">Maximum Students</dt>
              <dd className="font-semibold text-foreground">
                {formatLimit(plan.limits.students)}
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-muted-foreground">Maximum Teachers</dt>
              <dd className="font-semibold text-foreground">
                {formatLimit(plan.limits.teachers)}
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-muted-foreground">Maximum Staff</dt>
              <dd className="font-semibold text-foreground">
                {formatLimit(plan.limits.staff)}
              </dd>
            </div>
          </dl>
        </div>

        <div className="rounded-xl border border-border bg-card p-5 shadow-2xs">
          <h3 className="text-sm font-semibold text-foreground">
            Assigned Institutions
          </h3>
          <p className="mt-3 text-3xl font-semibold tabular-nums text-foreground">
            {assignedInstitutions.length}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {assignedInstitutions.length > 0
              ? 'Permanent delete is disabled while institutions reference this plan.'
              : 'No institutions are currently assigned to this plan.'}
          </p>
        </div>
      </div>

      {/* Features */}
      <section className="rounded-xl border border-border bg-card p-6 shadow-2xs">
        <h3 className="text-sm font-semibold text-foreground">
          Feature Entitlements
        </h3>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {PLAN_FEATURE_CATALOG.map((item) => {
            const enabled = Boolean(plan.features[item.key]);
            return (
              <div
                key={item.key}
                className="flex items-start gap-2.5 rounded-lg border border-border p-3 text-xs"
              >
                {enabled ? (
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                ) : (
                  <X className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground/60" />
                )}
                <div>
                  <p
                    className={
                      enabled
                        ? 'font-semibold text-foreground'
                        : 'font-medium text-muted-foreground line-through'
                    }
                  >
                    {item.label}
                  </p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Assigned Institutions List */}
      <section className="rounded-xl border border-border bg-card p-6 shadow-2xs">
        <h3 className="text-sm font-semibold text-foreground">
          Institutions Using {plan.name}
        </h3>
        {assignedInstitutions.length === 0 ? (
          <div className="mt-4">
            <EmptyState
              icon={Building2}
              title="No institutions assigned"
              description="Institutions subscribed to this plan will appear here."
            />
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-border text-muted-foreground">
                  <th className="pb-2.5 pr-3 font-medium">Institution</th>
                  <th className="pb-2.5 pr-3 font-medium">Type</th>
                  <th className="pb-2.5 pr-3 font-medium">Billing</th>
                  <th className="pb-2.5 pr-3 font-medium">Sub Status</th>
                  <th className="pb-2.5 text-right font-medium">Expiry</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {assignedInstitutions.map((inst) => (
                  <tr key={inst.id}>
                    <td className="py-3 pr-3">
                      <Link
                        href={`/admin/institutions/${inst.id}`}
                        className="font-medium text-foreground hover:underline"
                      >
                        {inst.name}
                      </Link>
                    </td>
                    <td className="py-3 pr-3 text-muted-foreground">
                      {inst.type}
                    </td>
                    <td className="py-3 pr-3 font-medium text-foreground">
                      ${inst.subscription.price.toLocaleString()} /{' '}
                      {inst.subscription.billingCycle}
                    </td>
                    <td className="py-3 pr-3 text-muted-foreground">
                      {inst.subscription.status}
                    </td>
                    <td className="py-3 text-right text-muted-foreground">
                      {inst.subscription.expiryDate}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Edit Plan Modal */}
      {editOpen ? (
        <ModalDialog
          open={editOpen}
          onClose={() => setEditOpen(false)}
          title={`Edit ${plan.name}`}
          description="Updates the plan template without overwriting existing institution overrides."
        >
          <div className="max-h-[75vh] overflow-y-auto pr-1">
            <PlanForm
              initialPlan={plan}
              currency={platformCurrency}
              isPlanNameTaken={isPlanNameTaken}
              submitLabel="Save Plan"
              onCancel={() => setEditOpen(false)}
              onSubmitPlan={(input) => {
                updatePlan(plan.id, input);
                toast.success(`Plan "${input.name}" updated.`);
                setEditOpen(false);
              }}
            />
          </div>
        </ModalDialog>
      ) : null}

      <TogglePlanStatusDialog
        plan={toggleOpen ? plan : null}
        onClose={() => setToggleOpen(false)}
      />

      {duplicateOpen ? (
        <DuplicatePlanDialog
          plan={plan}
          onDuplicated={(created) => router.push(`/admin/plans/${created.id}`)}
          onClose={() => setDuplicateOpen(false)}
        />
      ) : null}
    </div>
  );
}
