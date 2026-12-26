'use client';

import { Download } from 'lucide-react';
import { toast } from 'sonner';
import { AdminPageHeader } from '@/components/admin/ui/page-header';
import { Button } from '@/components/ui/button';
import {
  INITIAL_INSTITUTIONS,
  MONTHLY_REVENUE_MOCK,
} from '@/features/admin/data/admin-mock-data';

export function ReportsView() {
  const totalStudents = INITIAL_INSTITUTIONS.reduce(
    (sum, i) => sum + i.studentsCount,
    0,
  );
  const totalTeachers = INITIAL_INSTITUTIONS.reduce(
    (sum, i) => sum + i.teachersCount,
    0,
  );
  const avgStudentsPerInst = Math.round(
    totalStudents / Math.max(1, INITIAL_INSTITUTIONS.length),
  );
  const totalSixMonthRevenue = MONTHLY_REVENUE_MOCK.reduce(
    (sum, m) => sum + m.revenue,
    0,
  );

  const maxRev = Math.max(...MONTHLY_REVENUE_MOCK.map((m) => m.revenue));

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Reports & Analytics"
        description="Platform-wide growth, adoption, and revenue summaries across Schools and Colleges."
        actions={
          <Button
            variant="outline"
            onClick={() =>
              toast.success('Report CSV export prepared (preview mode).')
            }
          >
            <Download className="h-4 w-4" />
            Export Summary
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <article className="rounded-xl border border-border bg-card p-5 shadow-2xs">
          <p className="text-xs font-medium text-muted-foreground">
            6-Month Revenue
          </p>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-foreground">
            ${totalSixMonthRevenue.toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Jul – Dec 2026
          </p>
        </article>
        <article className="rounded-xl border border-border bg-card p-5 shadow-2xs">
          <p className="text-xs font-medium text-muted-foreground">
            Avg. Students / Institution
          </p>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-foreground">
            {avgStudentsPerInst.toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Across {INITIAL_INSTITUTIONS.length} institutions
          </p>
        </article>
        <article className="rounded-xl border border-border bg-card p-5 shadow-2xs">
          <p className="text-xs font-medium text-muted-foreground">
            Student-to-Teacher Ratio
          </p>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-foreground">
            {Math.round(totalStudents / Math.max(1, totalTeachers))}:1
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Platform average
          </p>
        </article>
      </div>

      <div className="rounded-xl border border-border bg-card p-5 shadow-2xs">
        <h3 className="text-sm font-semibold text-foreground">
          Revenue Breakdown by Month
        </h3>
        <div className="mt-5 space-y-3">
          {MONTHLY_REVENUE_MOCK.map((m) => (
            <div key={m.month} className="flex items-center gap-3 text-xs">
              <span className="w-10 font-medium text-muted-foreground">
                {m.month}
              </span>
              <div className="h-3 flex-1 overflow-hidden rounded-full bg-muted">
                <div
                  style={{ width: `${Math.round((m.revenue / maxRev) * 100)}%` }}
                  className="h-full rounded-full bg-zinc-900"
                />
              </div>
              <span className="w-20 text-right font-semibold tabular-nums text-foreground">
                ${m.revenue.toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
