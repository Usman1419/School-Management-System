'use client';

import { CreditCard, RefreshCw, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { AdminBadge, type BadgeVariant } from '@/components/admin/ui/badge';
import { AdminPageHeader } from '@/components/admin/ui/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { useAdminStore } from '@/features/admin/context/admin-store-context';
import type {
  BillingCycle,
  InstitutionType,
  SubscriptionStatus,
} from '@/features/admin/data/admin-mock-data';

interface DerivedSubscriptionRow {
  institutionId: string;
  institutionName: string;
  institutionType: InstitutionType;
  planName: string;
  billingCycle: BillingCycle;
  amount: number;
  renewalDate: string;
  status: SubscriptionStatus;
}

const SUB_STATUS_VARIANTS: Record<SubscriptionStatus, BadgeVariant> = {
  Active: 'success',
  Trial: 'neutral',
  'Expiring Soon': 'warning',
  Expired: 'danger',
};

export function SubscriptionsView() {
  const { institutions, extendSubscription } = useAdminStore();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | SubscriptionStatus>(
    'ALL',
  );

  const subscriptions = useMemo<DerivedSubscriptionRow[]>(
    () =>
      institutions.map((inst) => ({
        institutionId: inst.id,
        institutionName: inst.name,
        institutionType: inst.type,
        planName: inst.subscription.planName,
        billingCycle: inst.subscription.billingCycle,
        amount: inst.subscription.price,
        renewalDate: inst.subscription.expiryDate,
        status: inst.subscription.status,
      })),
    [institutions],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return subscriptions.filter((sub) => {
      const matchesSearch =
        q === '' ||
        sub.institutionName.toLowerCase().includes(q) ||
        sub.planName.toLowerCase().includes(q);
      const matchesStatus =
        statusFilter === 'ALL' || sub.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [subscriptions, search, statusFilter]);

  function handleRenew(sub: DerivedSubscriptionRow) {
    const days = sub.billingCycle === 'Yearly' ? 365 : 30;
    extendSubscription(sub.institutionId, days);
    toast.success(`Renewed ${sub.institutionName} (${sub.planName}).`);
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Subscriptions"
        description="Track institution billing cycles, trials, and renewals."
      />

      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 shadow-2xs sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search institution or plan..."
            aria-label="Search subscriptions"
            className="h-9 w-full rounded-md border border-border bg-background pl-9 pr-3 text-sm outline-none focus:border-ring"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(e.target.value as 'ALL' | SubscriptionStatus)
          }
          aria-label="Filter by subscription status"
          className="h-9 rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
        >
          <option value="ALL">All Statuses</option>
          <option value="Active">Active</option>
          <option value="Trial">Trial</option>
          <option value="Expiring Soon">Expiring Soon</option>
          <option value="Expired">Expired</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={CreditCard}
          title="No subscriptions found"
          description="Adjust your search or status filter."
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-border bg-card shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/30 text-xs font-medium text-muted-foreground">
                  <th className="px-4 py-3">Institution</th>
                  <th className="px-4 py-3">Plan</th>
                  <th className="px-4 py-3">Billing</th>
                  <th className="px-4 py-3">Renewal Date</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((sub) => (
                  <tr key={sub.institutionId} className="hover:bg-muted/20">
                    <td className="px-4 py-3.5">
                      <div className="font-medium text-foreground">
                        {sub.institutionName}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {sub.institutionType}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-xs font-medium text-foreground">
                      {sub.planName}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-xs text-muted-foreground">
                      ${sub.amount.toLocaleString()} / {sub.billingCycle}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-xs text-muted-foreground">
                      {sub.renewalDate}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <AdminBadge variant={SUB_STATUS_VARIANTS[sub.status]}>
                        {sub.status}
                      </AdminBadge>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={sub.status === 'Active'}
                        onClick={() => handleRenew(sub)}
                        className="h-8"
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                        Renew
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
