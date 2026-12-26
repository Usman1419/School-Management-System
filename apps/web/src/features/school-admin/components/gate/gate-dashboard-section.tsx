'use client';

import {
  Activity,
  Clock,
  DoorOpen,
  LogIn,
  LogOut,
  Users,
} from 'lucide-react';
import { AdminBadge } from '@/components/admin/ui/badge';
import type {
  GateEntryRecord,
  SchoolStudent,
} from '@/features/school-admin/data/school-admin-mock-data';
import { getSchoolTodayDate } from '@/features/school-admin/utils/attendance-utils';

interface GateDashboardSectionProps {
  gateRecords: GateEntryRecord[];
  students: SchoolStudent[];
}

export function GateDashboardSection({
  gateRecords,
  students,
}: GateDashboardSectionProps) {
  const today = getSchoolTodayDate();
  const todayEntries = gateRecords.filter((g) => g.date === today);

  // Latest student gate state today per active student
  const activeStudents = students.filter((s) => s.status === 'Active');
  let studentsInside = 0;
  let studentsLeft = 0;

  activeStudents.forEach((stu) => {
    const stuToday = todayEntries.filter(
      (g) =>
        g.type === 'Student' &&
        (g.personId === stu.id || g.reference === stu.admissionNo),
    );
    const latest = stuToday[0];
    if (latest?.direction === 'Check In') studentsInside += 1;
    else if (latest?.direction === 'Check Out') studentsLeft += 1;
  });

  const lateArrivals = todayEntries.filter(
    (g) => g.type === 'Student' && g.direction === 'Check In' && g.isLateArrival,
  ).length;

  const kpis = [
    {
      label: 'Total Entries Today',
      value: todayEntries.length,
      note: `Student & visitor logs on ${today}`,
      icon: DoorOpen,
      tone: 'text-foreground',
    },
    {
      label: 'Students Currently Inside',
      value: studentsInside,
      note: `Of ${activeStudents.length} active students`,
      icon: LogIn,
      tone: 'text-emerald-600',
    },
    {
      label: 'Students Who Have Left',
      value: studentsLeft,
      note: 'Checked out today',
      icon: LogOut,
      tone: 'text-sky-600',
    },
    {
      label: 'Late Arrivals Today',
      value: lateArrivals,
      note: 'After gate cutoff time',
      icon: Clock,
      tone: 'text-amber-600',
    },
  ];

  const recentActivity = gateRecords.slice(0, 5);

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
            Recent Gate Activity
          </h2>
          <Users className="h-3.5 w-3.5 text-muted-foreground" />
        </div>
        {recentActivity.length === 0 ? (
          <p className="mt-4 text-xs text-muted-foreground">
            No gate activity recorded yet.
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-border text-xs">
            {recentActivity.map((item) => (
              <li
                key={item.id}
                className="flex items-start justify-between gap-2 py-2 first:pt-0 last:pb-0"
              >
                <div className="flex min-w-0 items-start gap-2">
                  <Activity className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                  <div className="min-w-0">
                    <p className="truncate font-medium text-foreground">
                      {item.personName}
                    </p>
                    <p className="truncate text-[11px] text-muted-foreground">
                      {item.type} · {item.purposeOrClass}
                    </p>
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <AdminBadge
                    variant={
                      item.type === 'Visitor'
                        ? item.visitorStatus === 'Exited'
                          ? 'neutral'
                          : 'warning'
                        : item.direction === 'Check In'
                          ? item.isLateArrival
                            ? 'warning'
                            : 'success'
                          : 'neutral'
                    }
                  >
                    {item.type === 'Visitor'
                      ? item.visitorStatus ?? 'Inside'
                      : item.direction}
                  </AdminBadge>
                  <p className="mt-0.5 text-[10px] text-muted-foreground">
                    {item.time}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
