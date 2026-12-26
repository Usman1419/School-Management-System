'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { AdminBadge } from '@/components/admin/ui/badge';
import { AdminPageHeader } from '@/components/admin/ui/page-header';
import { useSchoolAdminStore } from '@/features/school-admin/context/school-admin-store';
import { cn } from '@/lib/utils';

export function ExamsView() {
  const { exams, examMarks, updateExamMark } = useSchoolAdminStore();
  const [tab, setTab] = useState<'schedule' | 'marks'>('schedule');

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Studies and Fees"
        title="Exams and Results"
        description="Manage examination schedules, student marks, and grading."
      />

      <div className="inline-flex rounded-lg border border-border bg-card p-1">
        <button
          type="button"
          onClick={() => setTab('schedule')}
          className={cn(
            'rounded-md px-3 py-1.5 text-xs font-medium',
            tab === 'schedule'
              ? 'bg-primary text-primary-foreground'
              : 'text-muted-foreground hover:text-foreground',
          )}
        >
          Examination Schedule
        </button>
        <button
          type="button"
          onClick={() => setTab('marks')}
          className={cn(
            'rounded-md px-3 py-1.5 text-xs font-medium',
            tab === 'marks'
              ? 'bg-primary text-primary-foreground'
              : 'text-muted-foreground hover:text-foreground',
          )}
        >
          Marks &amp; Results
        </button>
      </div>

      {tab === 'schedule' ? (
        <div className="overflow-hidden rounded-xl border border-border bg-card shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/30 text-xs font-medium text-muted-foreground">
                  <th className="px-4 py-3">Exam</th>
                  <th className="px-4 py-3">Class &amp; Subject</th>
                  <th className="px-4 py-3">Date &amp; Time</th>
                  <th className="px-4 py-3">Room</th>
                  <th className="px-4 py-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {exams.map((ex) => (
                  <tr key={ex.id} className="hover:bg-muted/20">
                    <td className="px-4 py-3.5 font-medium text-foreground">
                      {ex.examName}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-foreground">
                      {ex.className} · {ex.subject}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-xs text-muted-foreground">
                      {ex.examDate} · {ex.timeSlot}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-xs text-muted-foreground">
                      {ex.room}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-right">
                      <AdminBadge
                        variant={
                          ex.status === 'Upcoming' ? 'default' : 'success'
                        }
                      >
                        {ex.status}
                      </AdminBadge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-border bg-card shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/30 text-xs font-medium text-muted-foreground">
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Exam &amp; Subject</th>
                  <th className="px-4 py-3">Marks</th>
                  <th className="px-4 py-3">Grade</th>
                  <th className="px-4 py-3 text-right">Update Marks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {examMarks.map((mk) => (
                  <tr key={mk.id} className="hover:bg-muted/20">
                    <td className="px-4 py-3.5 font-medium text-foreground">
                      {mk.studentName}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-muted-foreground">
                      {mk.examName} · {mk.className} ({mk.subject})
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-xs font-semibold tabular-nums">
                      {mk.obtainedMarks} / {mk.totalMarks}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <AdminBadge variant="success">{mk.grade}</AdminBadge>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-right">
                      <input
                        type="number"
                        min={0}
                        max={mk.totalMarks}
                        value={mk.obtainedMarks}
                        aria-label={`Marks for ${mk.studentName}`}
                        onChange={(e) => {
                          const val = Math.max(
                            0,
                            Math.min(mk.totalMarks, Number(e.target.value) || 0),
                          );
                          updateExamMark(mk.id, val);
                          toast.success(`Updated marks for ${mk.studentName}.`);
                        }}
                        className="h-8 w-20 rounded-md border border-border bg-background px-2 text-right text-xs outline-none focus:border-ring"
                      />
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
