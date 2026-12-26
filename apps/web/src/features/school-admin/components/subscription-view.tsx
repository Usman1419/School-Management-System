'use client';

import { Info } from 'lucide-react';
import { AdminBadge } from '@/components/admin/ui/badge';
import { AdminPageHeader } from '@/components/admin/ui/page-header';
import { useSchoolAdminStore } from '@/features/school-admin/context/school-admin-store';

export function SchoolSubscriptionView() {
  const { schoolSetup, students, staff } = useSchoolAdminStore();

  const maxStudentsMock = 2000;
  const maxTeachersMock = 150;
  const studentPct = Math.min(
    100,
    Math.round((students.length / maxStudentsMock) * 100),
  );
  const teacherPct = Math.min(
    100,
    Math.round((staff.length / maxTeachersMock) * 100),
  );

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="System"
        title="Subscription"
        description={`Current SaaS plan and usage summary for ${schoolSetup.schoolName}, ${schoolSetup.location}.`}
        actions={<AdminBadge variant="success">Active (Mock)</AdminBadge>}
      />

      <div className="flex items-start gap-2.5 rounded-xl border border-border bg-muted/40 p-4 text-xs text-muted-foreground">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-foreground" />
        <span>
          Subscription values shown below are clearly labeled mock placeholders.
          Final SaaS pricing and currency are managed by the platform and not
          hardcoded here.
        </span>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-border bg-card p-6 shadow-2xs">
          <h3 className="text-sm font-semibold text-foreground">
            Plan Overview
          </h3>
          <dl className="mt-4 space-y-3 text-xs">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Assigned Plan</dt>
              <dd className="font-semibold text-foreground">
                Growth (Mock Plan)
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Status</dt>
              <dd>
                <AdminBadge variant="success">Active</AdminBadge>
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Expiry Date</dt>
              <dd className="font-medium text-foreground">
                2027-06-30 (Mock)
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Billing Amount</dt>
              <dd className="text-muted-foreground">
                Mock value — final pricing not configured
              </dd>
            </div>
          </dl>
        </section>

        <section className="rounded-xl border border-border bg-card p-6 shadow-2xs">
          <h3 className="text-sm font-semibold text-foreground">
            Capacity Usage (Mock Limits)
          </h3>
          <div className="mt-4 space-y-4">
            <div>
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Students</span>
                <span className="font-medium text-foreground">
                  {students.length} / {maxStudentsMock.toLocaleString()} (
                  {studentPct}%)
                </span>
              </div>
              <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-muted">
                <div
                  style={{ width: `${Math.max(2, studentPct)}%` }}
                  className="h-full bg-zinc-900"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Teachers &amp; Staff</span>
                <span className="font-medium text-foreground">
                  {staff.length} / {maxTeachersMock.toLocaleString()} (
                  {teacherPct}%)
                </span>
              </div>
              <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-muted">
                <div
                  style={{ width: `${Math.max(2, teacherPct)}%` }}
                  className="h-full bg-zinc-600"
                />
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
