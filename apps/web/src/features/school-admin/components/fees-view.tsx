'use client';

import { Receipt, Wallet } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { AdminBadge, type BadgeVariant } from '@/components/admin/ui/badge';
import { ModalDialog } from '@/components/admin/ui/modal-dialog';
import { AdminPageHeader } from '@/components/admin/ui/page-header';
import { Button } from '@/components/ui/button';
import { useSchoolAdminStore } from '@/features/school-admin/context/school-admin-store';
import type { FeeDueRecord } from '@/features/school-admin/data/school-admin-mock-data';
import { cn } from '@/lib/utils';

const FEE_VARIANTS: Record<FeeDueRecord['status'], BadgeVariant> = {
  Paid: 'success',
  Partial: 'warning',
  Pending: 'danger',
};

export function FeesView() {
  const { fees, recordFeePayment, schoolSetup } = useSchoolAdminStore();
  const [tab, setTab] = useState<'dues' | 'structures'>('dues');
  const [receiptTarget, setReceiptTarget] = useState<FeeDueRecord | null>(null);

  const totalExpected = fees.reduce((s, f) => s + f.amountUnits, 0);
  const totalCollected = fees.reduce((s, f) => s + f.paidUnits, 0);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Studies and Fees"
        title="Fees"
        description="Manage student fee dues, mock payment receipts, and class fee structures."
        actions={
          <AdminBadge variant="neutral">
            Sample Units (No currency assumed)
          </AdminBadge>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <article className="rounded-xl border border-border bg-card p-4 shadow-2xs">
          <p className="text-xs text-muted-foreground">Total Billed (Mock)</p>
          <p className="mt-1 text-xl font-semibold tabular-nums">
            {totalExpected.toLocaleString()} units
          </p>
        </article>
        <article className="rounded-xl border border-border bg-card p-4 shadow-2xs">
          <p className="text-xs text-muted-foreground">Collected (Mock)</p>
          <p className="mt-1 text-xl font-semibold tabular-nums text-emerald-700">
            {totalCollected.toLocaleString()} units
          </p>
        </article>
        <article className="rounded-xl border border-border bg-card p-4 shadow-2xs">
          <p className="text-xs text-muted-foreground">Pending Dues (Mock)</p>
          <p className="mt-1 text-xl font-semibold tabular-nums text-amber-700">
            {(totalExpected - totalCollected).toLocaleString()} units
          </p>
        </article>
      </div>

      <div className="inline-flex rounded-lg border border-border bg-card p-1">
        <button
          type="button"
          onClick={() => setTab('dues')}
          className={cn(
            'rounded-md px-3 py-1.5 text-xs font-medium',
            tab === 'dues'
              ? 'bg-primary text-primary-foreground'
              : 'text-muted-foreground hover:text-foreground',
          )}
        >
          Student Dues &amp; Receipts
        </button>
        <button
          type="button"
          onClick={() => setTab('structures')}
          className={cn(
            'rounded-md px-3 py-1.5 text-xs font-medium',
            tab === 'structures'
              ? 'bg-primary text-primary-foreground'
              : 'text-muted-foreground hover:text-foreground',
          )}
        >
          Fee Structures
        </button>
      </div>

      {tab === 'dues' ? (
        <div className="overflow-hidden rounded-xl border border-border bg-card shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/30 text-xs font-medium text-muted-foreground">
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Term</th>
                  <th className="px-4 py-3">Amount (Mock)</th>
                  <th className="px-4 py-3">Paid</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {fees.map((f) => {
                  const balance = f.amountUnits - f.paidUnits;
                  return (
                    <tr key={f.id} className="hover:bg-muted/20">
                      <td className="px-4 py-3.5">
                        <div className="font-medium text-foreground">
                          {f.studentName}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {f.className} · {f.admissionNo}
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-xs text-muted-foreground">
                        {f.termLabel}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-xs font-medium tabular-nums">
                        {f.amountUnits.toLocaleString()} units
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-xs tabular-nums text-muted-foreground">
                        {f.paidUnits.toLocaleString()} units
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5">
                        <AdminBadge variant={FEE_VARIANTS[f.status]}>
                          {f.status}
                        </AdminBadge>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {balance > 0 ? (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                recordFeePayment(f.id, balance);
                                toast.success(
                                  `Recorded mock payment for ${f.studentName}.`,
                                );
                              }}
                              className="h-8"
                            >
                              <Wallet className="h-3.5 w-3.5" />
                              Mark Paid
                            </Button>
                          ) : null}
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setReceiptTarget(f)}
                            className="h-8"
                          >
                            <Receipt className="h-3.5 w-3.5" />
                            Receipt
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            { cls: 'Class 10', tuition: '4,500 units / month' },
            { cls: 'Class 9', tuition: '4,200 units / month' },
            { cls: 'Class 8', tuition: '3,800 units / month' },
          ].map((item) => (
            <div
              key={item.cls}
              className="rounded-xl border border-border bg-card p-5 shadow-2xs"
            >
              <h3 className="text-sm font-semibold text-foreground">
                {item.cls}
              </h3>
              <p className="mt-1 text-xs text-muted-foreground">
                Monthly Tuition (Mock): {item.tuition}
              </p>
            </div>
          ))}
        </div>
      )}

      <ModalDialog
        open={Boolean(receiptTarget)}
        onClose={() => setReceiptTarget(null)}
        title={`Fee Receipt · ${receiptTarget?.receiptNo ?? ''}`}
        description={`${schoolSetup.schoolName}, ${schoolSetup.location}`}
      >
        {receiptTarget ? (
          <dl className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <dt className="text-muted-foreground">Student</dt>
              <dd className="font-medium">{receiptTarget.studentName}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Class</dt>
              <dd className="font-medium">{receiptTarget.className}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Paid (Mock Units)</dt>
              <dd className="font-semibold">
                {receiptTarget.paidUnits.toLocaleString()} /{' '}
                {receiptTarget.amountUnits.toLocaleString()}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Status</dt>
              <dd className="font-medium">{receiptTarget.status}</dd>
            </div>
          </dl>
        ) : null}
      </ModalDialog>
    </div>
  );
}
