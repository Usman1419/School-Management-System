'use client';

import { Eye, Search, Wallet } from 'lucide-react';
import { useMemo, useState } from 'react';
import { AdminBadge, type BadgeVariant } from '@/components/admin/ui/badge';
import { ModalDialog } from '@/components/admin/ui/modal-dialog';
import { AdminPageHeader } from '@/components/admin/ui/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import {
  INITIAL_PAYMENTS,
  type PaymentRecord,
  type PaymentStatus,
} from '@/features/admin/data/admin-mock-data';

const PAYMENT_VARIANTS: Record<PaymentStatus, BadgeVariant> = {
  Paid: 'success',
  Pending: 'warning',
  Failed: 'danger',
  Refunded: 'neutral',
};

export function PaymentsView() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | PaymentStatus>(
    'ALL',
  );
  const [selected, setSelected] = useState<PaymentRecord | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return INITIAL_PAYMENTS.filter((pay) => {
      const matchesSearch =
        q === '' ||
        pay.invoiceNumber.toLowerCase().includes(q) ||
        pay.institutionName.toLowerCase().includes(q);
      const matchesStatus =
        statusFilter === 'ALL' || pay.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [search, statusFilter]);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Payments"
        description="Review institution subscription invoices and payment settlements."
      />

      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 shadow-2xs sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search invoice # or institution..."
            aria-label="Search payments"
            className="h-9 w-full rounded-md border border-border bg-background pl-9 pr-3 text-sm outline-none focus:border-ring"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(e.target.value as 'ALL' | PaymentStatus)
          }
          aria-label="Filter by payment status"
          className="h-9 rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
        >
          <option value="ALL">All Statuses</option>
          <option value="Paid">Paid</option>
          <option value="Pending">Pending</option>
          <option value="Failed">Failed</option>
          <option value="Refunded">Refunded</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Wallet}
          title="No payments found"
          description="Try clearing your invoice search or status filter."
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-border bg-card shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/30 text-xs font-medium text-muted-foreground">
                  <th className="px-4 py-3">Invoice</th>
                  <th className="px-4 py-3">Institution</th>
                  <th className="px-4 py-3">Plan</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Method</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((pay) => (
                  <tr key={pay.id} className="hover:bg-muted/20">
                    <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs font-medium text-foreground">
                      {pay.invoiceNumber}
                    </td>
                    <td className="px-4 py-3.5 text-xs font-medium text-foreground">
                      {pay.institutionName}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-xs text-muted-foreground">
                      {pay.planName}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-xs font-semibold tabular-nums text-foreground">
                      ${pay.amount.toLocaleString()}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-xs text-muted-foreground">
                      {pay.method}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <AdminBadge variant={PAYMENT_VARIANTS[pay.status]}>
                        {pay.status}
                      </AdminBadge>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setSelected(pay)}
                        aria-label={`View invoice ${pay.invoiceNumber}`}
                        className="h-8 w-8"
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ModalDialog
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.invoiceNumber ?? 'Invoice Details'}
        description={selected?.institutionName}
      >
        {selected ? (
          <dl className="grid grid-cols-2 gap-4 text-xs">
            <div>
              <dt className="text-muted-foreground">Plan</dt>
              <dd className="mt-0.5 font-medium text-foreground">
                {selected.planName}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Amount</dt>
              <dd className="mt-0.5 font-medium text-foreground">
                ${selected.amount.toLocaleString()}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Payment Method</dt>
              <dd className="mt-0.5 font-medium text-foreground">
                {selected.method}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Date</dt>
              <dd className="mt-0.5 font-medium text-foreground">
                {selected.paidAt}
              </dd>
            </div>
          </dl>
        ) : null}
      </ModalDialog>
    </div>
  );
}
