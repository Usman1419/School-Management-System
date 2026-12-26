'use client';

import { Check, FileText, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { AdminBadge, type BadgeVariant } from '@/components/admin/ui/badge';
import { AdminPageHeader } from '@/components/admin/ui/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { useSchoolAdminStore } from '@/features/school-admin/context/school-admin-store';
import type { LeaveRequestItem } from '@/features/school-admin/data/school-admin-mock-data';

const LEAVE_VARIANTS: Record<LeaveRequestItem['status'], BadgeVariant> = {
  Pending: 'warning',
  Approved: 'success',
  Rejected: 'danger',
};

export function LeaveRequestsView() {
  const { leaveRequests, updateLeaveStatus } = useSchoolAdminStore();
  const [statusFilter, setStatusFilter] = useState<
    'ALL' | LeaveRequestItem['status']
  >('ALL');
  const [typeFilter, setTypeFilter] = useState<'ALL' | 'Student' | 'Teacher'>(
    'ALL',
  );

  const filtered = useMemo(() => {
    return leaveRequests.filter((lv) => {
      const mStatus = statusFilter === 'ALL' || lv.status === statusFilter;
      const mType = typeFilter === 'ALL' || lv.applicantType === typeFilter;
      return mStatus && mType;
    });
  }, [leaveRequests, statusFilter, typeFilter]);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Every Day"
        title="Leave Requests"
        description="Review, approve, or reject student and teacher leave applications."
      />

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-4 shadow-2xs">
        <span className="text-xs font-medium text-muted-foreground">
          {filtered.length} request{filtered.length === 1 ? '' : 's'}
        </span>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={typeFilter}
            onChange={(e) =>
              setTypeFilter(e.target.value as 'ALL' | 'Student' | 'Teacher')
            }
            aria-label="Filter by applicant type"
            className="h-9 rounded-md border border-border bg-background px-3 text-xs outline-none focus:border-ring"
          >
            <option value="ALL">Students &amp; Teachers</option>
            <option value="Student">Students Only</option>
            <option value="Teacher">Teachers Only</option>
          </select>
          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(
                e.target.value as 'ALL' | LeaveRequestItem['status'],
              )
            }
            aria-label="Filter by status"
            className="h-9 rounded-md border border-border bg-background px-3 text-xs outline-none focus:border-ring"
          >
            <option value="ALL">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No leave requests match your filter"
          description="Try resetting the status or applicant filter."
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((lv) => (
            <article
              key={lv.id}
              className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-card p-5 shadow-2xs sm:flex-row sm:items-center"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-semibold text-foreground">
                    {lv.applicantName}
                  </h3>
                  <AdminBadge variant="neutral">{lv.applicantType}</AdminBadge>
                  <AdminBadge variant={LEAVE_VARIANTS[lv.status]}>
                    {lv.status}
                  </AdminBadge>
                </div>
                <p className="text-xs text-muted-foreground">
                  {lv.classOrRole} · {lv.fromDate} to {lv.toDate}
                </p>
                <p className="text-xs text-foreground">{lv.reason}</p>
              </div>

              {lv.status === 'Pending' ? (
                <div className="flex shrink-0 items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      updateLeaveStatus(lv.id, 'Rejected');
                      toast.success(`Rejected leave for ${lv.applicantName}.`);
                    }}
                    className="text-destructive hover:bg-rose-50"
                  >
                    <X className="h-3.5 w-3.5" />
                    Reject
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => {
                      updateLeaveStatus(lv.id, 'Approved');
                      toast.success(`Approved leave for ${lv.applicantName}.`);
                    }}
                  >
                    <Check className="h-3.5 w-3.5" />
                    Approve
                  </Button>
                </div>
              ) : null}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
