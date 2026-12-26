'use client';

import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { AdminPageHeader } from '@/components/admin/ui/page-header';
import { Button } from '@/components/ui/button';
import { useSchoolAdminStore } from '@/features/school-admin/context/school-admin-store';

export function SchoolSetupView() {
  const { schoolSetup, updateSchoolSetup } = useSchoolAdminStore();
  const [form, setForm] = useState(schoolSetup);

  function handleSave(e: FormEvent) {
    e.preventDefault();
    if (!form.schoolName.trim() || !form.location.trim()) {
      toast.error('School name and location are required.');
      return;
    }
    updateSchoolSetup(form);
    toast.success('School setup saved (mock state).');
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="System"
        title="School Setup"
        description="Configure school profile, academic year, and daily school timings."
      />

      <form
        onSubmit={handleSave}
        className="max-w-2xl space-y-4 rounded-xl border border-border bg-card p-6 shadow-2xs"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-foreground">
              School Name *
            </label>
            <input
              required
              value={form.schoolName}
              onChange={(e) => setForm({ ...form, schoolName: e.target.value })}
              className="mt-1.5 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-foreground">
              Location *
            </label>
            <input
              required
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="mt-1.5 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-foreground">
              Academic Year
            </label>
            <input
              value={form.academicYear}
              onChange={(e) =>
                setForm({ ...form, academicYear: e.target.value })
              }
              className="mt-1.5 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-foreground">
              Working Days
            </label>
            <input
              value={form.workingDays}
              onChange={(e) =>
                setForm({ ...form, workingDays: e.target.value })
              }
              className="mt-1.5 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-foreground">
              School Start Time
            </label>
            <input
              type="time"
              value={form.schoolStartTime}
              onChange={(e) =>
                setForm({ ...form, schoolStartTime: e.target.value })
              }
              className="mt-1.5 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-foreground">
              School End Time
            </label>
            <input
              type="time"
              value={form.schoolEndTime}
              onChange={(e) =>
                setForm({ ...form, schoolEndTime: e.target.value })
              }
              className="mt-1.5 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
            />
          </div>
        </div>

        <div className="flex justify-end border-t border-border pt-4">
          <Button type="submit">Save School Setup</Button>
        </div>
      </form>
    </div>
  );
}
