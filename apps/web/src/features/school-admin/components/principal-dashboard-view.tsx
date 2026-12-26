'use client';

import {
  Activity,
  ArrowRight,
  BellRing,
  BookOpen,
  CalendarCheck,
  CalendarClock,
  DoorOpen,
  FileText,
  GraduationCap,
  Plus,
  Users,
  Wallet,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AdminBadge } from '@/components/admin/ui/badge';
import { AdminPageHeader } from '@/components/admin/ui/page-header';
import { useSchoolAdminStore } from '@/features/school-admin/context/school-admin-store';
import { getSchoolTodayDate } from '@/features/school-admin/utils/attendance-utils';

export function PrincipalDashboardView() {
  const pathname = usePathname();
  const prefix = pathname.startsWith('/school-admin') ? '/school-admin' : '';

  const {
    schoolSetup,
    students,
    staff,
    attendance,
    fees,
    classes,
    sections,
    subjectItems,
    lectures,
    leaveRequests,
    notices,
    gateRecords,
  } = useSchoolAdminStore();

  const todayDate = getSchoolTodayDate();
  const studentAtt = attendance.filter(
    (a) => a.personType === 'Student' && a.date === todayDate,
  );
  const studentPresent = studentAtt.filter(
    (a) => a.status === 'Present' || a.status === 'Late',
  ).length;
  const studentAbsent = studentAtt.filter((a) => a.status === 'Absent').length;
  const studentAttPct =
    studentAtt.length > 0
      ? Math.round((studentPresent / studentAtt.length) * 100)
      : 0;

  const totalFeeExpected = fees.reduce((s, f) => s + f.amountUnits, 0);
  const totalFeeCollected = fees.reduce((s, f) => s + f.paidUnits, 0);
  const totalFeePending = totalFeeExpected - totalFeeCollected;
  const feePct =
    totalFeeExpected > 0
      ? Math.round((totalFeeCollected / totalFeeExpected) * 100)
      : 0;

  const pendingLeaves = leaveRequests.filter((l) => l.status === 'Pending');
  const publishedNotices = notices.filter((n) => n.status === 'Published');

  const classMap = new Map(classes.map((c) => [c.id, c.name]));
  const sectionMap = new Map(sections.map((s) => [s.id, s.name]));
  const subjectMap = new Map(subjectItems.map((s) => [s.id, s.name]));
  const staffMap = new Map(staff.map((s) => [s.id, s.fullName]));

  const kpis = [
    {
      label: 'Total Students',
      value: students.length.toLocaleString(),
      note: `${students.filter((s) => s.status === 'Active').length} active enrolled`,
      icon: GraduationCap,
      href: `${prefix}/students`,
    },
    {
      label: 'Teachers & Staff',
      value: staff.length.toLocaleString(),
      note: `${staff.filter((s) => s.employmentCategory === 'Teaching').length} teaching staff`,
      icon: Users,
      href: `${prefix}/teachers`,
    },
    {
      label: "Today's Present Students",
      value: studentPresent.toLocaleString(),
      note: `${studentAttPct}% of ${studentAtt.length} marked`,
      icon: CalendarCheck,
      href: `${prefix}/attendance`,
    },
    {
      label: "Today's Absent Students",
      value: studentAbsent.toLocaleString(),
      note: 'Requires guardian follow-up',
      icon: CalendarCheck,
      href: `${prefix}/attendance`,
    },
    {
      label: "Today's Collected Fees",
      value: `${totalFeeCollected.toLocaleString()} units`,
      note: `${feePct}% of billed (mock)`,
      icon: Wallet,
      href: `${prefix}/fees`,
    },
    {
      label: 'Pending Fees',
      value: `${totalFeePending.toLocaleString()} units`,
      note: `${fees.filter((f) => f.status !== 'Paid').length} student(s) due`,
      icon: Wallet,
      href: `${prefix}/fees`,
    },
  ];

  const quickActions = [
    {
      label: 'Add Class / Timetable',
      href: `${prefix}/classes`,
      icon: BookOpen,
    },
    {
      label: 'Admit Student',
      href: `${prefix}/students/new`,
      icon: Plus,
    },
    {
      label: 'Add Teacher / Staff',
      href: `${prefix}/teachers/new`,
      icon: Users,
    },
    {
      label: 'Gate Attendance',
      href: `${prefix}/gate-attendance`,
      icon: DoorOpen,
    },
    {
      label: `Leave Requests (${pendingLeaves.length})`,
      href: `${prefix}/leave-requests`,
      icon: FileText,
    },
    {
      label: 'Post Notice',
      href: `${prefix}/notices`,
      icon: BellRing,
    },
  ];

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow={`${schoolSetup.schoolName} · ${schoolSetup.location}`}
        title="Principal Dashboard"
        description={`Academic Year ${schoolSetup.academicYear} · Live overview of students, staff, classes, attendance, and fees.`}
        actions={
          <AdminBadge variant="neutral">
            Simulated School Data (localStorage)
          </AdminBadge>
        }
      />

      {/* 6 Primary KPI Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {kpis.map(({ label, value, note, icon: Icon, href }) => (
          <Link
            key={label}
            href={href}
            className="rounded-xl border border-border bg-card p-4 shadow-2xs transition-shadow hover:shadow-xs"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-muted-foreground">
                {label}
              </span>
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-border bg-muted/40 text-muted-foreground">
                <Icon className="h-3.5 w-3.5" />
              </span>
            </div>
            <p className="mt-2.5 text-xl font-semibold tabular-nums text-foreground">
              {value}
            </p>
            <p className="mt-1 text-[11px] text-muted-foreground">{note}</p>
          </Link>
        ))}
      </section>

      {/* Attendance Overview + Quick Actions */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-border bg-card p-5 shadow-2xs lg:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-foreground">
                Attendance Overview
              </h3>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Today&apos;s student &amp; staff attendance summary
              </p>
            </div>
            <Link
              href={`${prefix}/attendance`}
              className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
            >
              Open Register <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-5 space-y-4">
            <div>
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">
                  Students Present / Late
                </span>
                <span className="font-semibold text-foreground">
                  {studentPresent} / {studentAtt.length} ({studentAttPct}%)
                </span>
              </div>
              <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-muted">
                <div
                  style={{ width: `${studentAttPct}%` }}
                  className="h-full bg-zinc-900"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
              <div className="rounded-lg border border-border bg-muted/20 p-3">
                <p className="text-muted-foreground">Classes Active</p>
                <p className="mt-1 text-lg font-semibold">
                  {classes.filter((c) => c.status === 'Active').length}
                </p>
              </div>
              <div className="rounded-lg border border-border bg-muted/20 p-3">
                <p className="text-muted-foreground">Sections</p>
                <p className="mt-1 text-lg font-semibold">{sections.length}</p>
              </div>
              <div className="rounded-lg border border-border bg-muted/20 p-3">
                <p className="text-muted-foreground">Weekly Lectures</p>
                <p className="mt-1 text-lg font-semibold">{lectures.length}</p>
              </div>
              <div className="rounded-lg border border-border bg-muted/20 p-3">
                <p className="text-muted-foreground">Pending Leaves</p>
                <p className="mt-1 text-lg font-semibold">
                  {pendingLeaves.length}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="rounded-xl border border-border bg-card p-5 shadow-2xs">
          <h3 className="text-sm font-semibold text-foreground">
            Quick Actions
          </h3>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Jump directly to daily school operations
          </p>
          <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
            {quickActions.map(({ label, href, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className="flex items-center justify-between rounded-lg border border-border px-3 py-2 text-xs font-medium text-foreground transition-colors hover:bg-accent"
              >
                <span className="flex items-center gap-2">
                  <Icon className="h-3.5 w-3.5 text-muted-foreground" />
                  {label}
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Upcoming Classes (Lectures) + Recent School Activity */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-border bg-card p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-foreground">
                Upcoming Classes &amp; Lectures
              </h3>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Scheduled weekly timetable sessions
              </p>
            </div>
            <Link
              href={`${prefix}/classes`}
              className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
            >
              Manage Timetable <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <ul className="mt-4 divide-y divide-border text-xs">
            {lectures.slice(0, 5).map((lec) => (
              <li
                key={lec.id}
                className="flex items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0"
              >
                <div className="flex items-center gap-2.5">
                  <CalendarClock className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="font-medium text-foreground">
                      {classMap.get(lec.classId)} ·{' '}
                      {sectionMap.get(lec.sectionId)} —{' '}
                      {subjectMap.get(lec.subjectId)}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {staffMap.get(lec.teacherId)} · {lec.room}
                    </p>
                  </div>
                </div>
                <span className="whitespace-nowrap text-[11px] font-medium text-muted-foreground">
                  {lec.day} · {lec.startTime}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-border bg-card p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-foreground">
                Recent School Activity &amp; Notices
              </h3>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Gate entries and latest circulars
              </p>
            </div>
            <Link
              href={`${prefix}/gate-attendance`}
              className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
            >
              Gate Log <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <ul className="mt-4 divide-y divide-border text-xs">
            {gateRecords.slice(0, 3).map((g) => (
              <li
                key={g.id}
                className="flex items-start gap-3 py-2.5 first:pt-0"
              >
                <Activity className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                <div className="min-w-0 flex-1">
                  <div className="flex justify-between gap-2">
                    <p className="font-medium text-foreground">
                      {g.personName} ({g.direction})
                    </p>
                    <span className="text-[11px] text-muted-foreground">
                      {g.time}
                    </span>
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    {g.type} · {g.purposeOrClass}
                  </p>
                </div>
              </li>
            ))}
            {publishedNotices.slice(0, 2).map((n) => (
              <li key={n.id} className="flex items-start gap-3 py-2.5 last:pb-0">
                <BellRing className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                <div className="min-w-0 flex-1">
                  <div className="flex justify-between gap-2">
                    <p className="font-medium text-foreground">{n.title}</p>
                    <span className="text-[11px] text-muted-foreground">
                      {n.publishedAt}
                    </span>
                  </div>
                  <p className="truncate text-[11px] text-muted-foreground">
                    {n.body}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
