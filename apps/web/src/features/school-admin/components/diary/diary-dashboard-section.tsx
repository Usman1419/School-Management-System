'use client';

import {
  Activity,
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AdminBadge } from '@/components/admin/ui/badge';
import type {
  HomeworkItem,
  HomeworkSubmission,
} from '@/features/school-admin/data/school-admin-mock-data';
import { getSchoolTodayDate } from '@/features/school-admin/utils/attendance-utils';

interface DiaryDashboardSectionProps {
  homework: HomeworkItem[];
  submissions: HomeworkSubmission[];
}

export function getHomeworkStatus(
  item: HomeworkItem,
  today: string,
): 'Completed' | 'Overdue' | 'Active' {
  if (item.totalStudents > 0 && item.submissionsCount >= item.totalStudents) {
    return 'Completed';
  }
  if (item.dueDate < today) {
    return 'Overdue';
  }
  return 'Active';
}

export function DiaryDashboardSection({
  homework,
  submissions,
}: DiaryDashboardSectionProps) {
  const pathname = usePathname();
  const baseHref = pathname.startsWith('/school-admin/diary-homework')
    ? '/school-admin/diary-homework'
    : pathname.startsWith('/school-admin/diary')
      ? '/school-admin/diary'
      : '/diary';

  const today = getSchoolTodayDate();

  const totalAssigned = homework.length;
  const pendingCount = submissions.filter((s) => s.status === 'Pending').length;
  const submittedCount = submissions.filter(
    (s) => s.status !== 'Pending',
  ).length;
  const overdueCount = homework.filter(
    (h) => getHomeworkStatus(h, today) === 'Overdue',
  ).length;

  const kpis = [
    {
      label: 'Total Homework Assigned',
      value: totalAssigned,
      note: 'Across all classes',
      icon: BookOpen,
      tone: 'text-foreground',
    },
    {
      label: 'Pending Submissions',
      value: pendingCount,
      note: 'Awaiting student work',
      icon: Clock,
      tone: 'text-amber-600',
    },
    {
      label: 'Submitted Homework',
      value: submittedCount,
      note: 'Submitted, late, or graded',
      icon: CheckCircle2,
      tone: 'text-emerald-600',
    },
    {
      label: 'Overdue Homework',
      value: overdueCount,
      note: `Past due date (${today})`,
      icon: AlertCircle,
      tone: 'text-rose-600',
    },
  ];

  const recentHomework = homework.slice(0, 4);

  return (
    <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      <div className="grid grid-cols-2 gap-3 lg:col-span-2">
        {kpis.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-xl border border-border bg-card p-4 shadow-2xs"
            >
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>{card.label}</span>
                <Icon className="h-4 w-4" />
              </div>
              <p className={`mt-2 text-2xl font-semibold tracking-tight ${card.tone}`}>
                {card.value}
              </p>
              <p className="mt-1 text-[11px] text-muted-foreground">{card.note}</p>
            </div>
          );
        })}
      </div>

      <div className="rounded-xl border border-border bg-card p-4 shadow-2xs">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-semibold text-foreground">
            Recent Homework Activity
          </h2>
          <Activity className="h-3.5 w-3.5 text-muted-foreground" />
        </div>
        {recentHomework.length === 0 ? (
          <p className="mt-4 text-xs text-muted-foreground">
            No homework assigned yet.
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-border text-xs">
            {recentHomework.map((hw) => {
              const st = getHomeworkStatus(hw, today);
              return (
                <li
                  key={hw.id}
                  className="flex items-start justify-between gap-2 py-2 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <Link
                      href={`${baseHref}/${hw.id}`}
                      className="block truncate font-medium text-foreground hover:underline"
                    >
                      {hw.title}
                    </Link>
                    <p className="truncate text-[11px] text-muted-foreground">
                      {hw.className} · {hw.section} · {hw.subject}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <AdminBadge
                      variant={
                        st === 'Completed'
                          ? 'success'
                          : st === 'Overdue'
                            ? 'danger'
                            : 'neutral'
                      }
                    >
                      {st}
                    </AdminBadge>
                    <p className="mt-0.5 text-[10px] text-muted-foreground">
                      {hw.submissionsCount}/{hw.totalStudents}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
