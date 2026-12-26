'use client';

import {
  CalendarCheck,
  Clock,
  Percent,
  UserCheck,
  UserMinus,
  Users,
} from 'lucide-react';
import type {
  AttendanceRecord,
  SchoolStudent,
} from '@/features/school-admin/data/school-admin-mock-data';
import { calculateAttendancePercentage } from '@/features/school-admin/utils/attendance-utils';

interface AttendanceSummaryCardsProps {
  students: SchoolStudent[];
  attendance: AttendanceRecord[];
  selectedDate: string;
  classIdFilter: string;
  sectionIdFilter: string;
}

export function AttendanceSummaryCards({
  students,
  attendance,
  selectedDate,
  classIdFilter,
  sectionIdFilter,
}: AttendanceSummaryCardsProps) {
  const enrolledStudents = students.filter((s) => {
    if (s.status !== 'Active') return false;
    if (s.admissionDate > selectedDate) return false;
    if (classIdFilter !== 'ALL' && s.classId !== classIdFilter) return false;
    if (sectionIdFilter !== 'ALL' && s.sectionId !== sectionIdFilter)
      return false;
    return true;
  });

  const dayRecords = attendance.filter((a) => {
    if (a.personType !== 'Student') return false;
    if (a.date !== selectedDate) return false;
    if (classIdFilter !== 'ALL' && a.classId !== classIdFilter) return false;
    if (sectionIdFilter !== 'ALL' && a.sectionId !== sectionIdFilter)
      return false;
    return true;
  });

  const presentCount = dayRecords.filter((r) => r.status === 'Present').length;
  const absentCount = dayRecords.filter((r) => r.status === 'Absent').length;
  const lateCount = dayRecords.filter((r) => r.status === 'Late').length;
  const leaveCount = dayRecords.filter((r) => r.status === 'Leave').length;
  const markedCount = dayRecords.length;

  const percentage = calculateAttendancePercentage(
    presentCount,
    lateCount,
    markedCount,
  );

  const cards = [
    {
      label: 'Total Enrolled',
      value: enrolledStudents.length,
      note: 'Active eligible students',
      icon: Users,
      tone: 'text-foreground',
    },
    {
      label: 'Present',
      value: presentCount,
      note: `On ${selectedDate}`,
      icon: UserCheck,
      tone: 'text-emerald-600',
    },
    {
      label: 'Absent',
      value: absentCount,
      note: `On ${selectedDate}`,
      icon: UserMinus,
      tone: 'text-rose-600',
    },
    {
      label: 'Late',
      value: lateCount,
      note: `On ${selectedDate}`,
      icon: Clock,
      tone: 'text-amber-600',
    },
    {
      label: 'On Leave',
      value: leaveCount,
      note: `On ${selectedDate}`,
      icon: CalendarCheck,
      tone: 'text-sky-600',
    },
    {
      label: 'Attendance %',
      value: `${percentage}%`,
      note:
        markedCount > 0
          ? `${presentCount + lateCount}/${markedCount} marked`
          : 'No records marked',
      icon: Percent,
      tone: 'text-foreground',
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
      {cards.map((card) => {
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
  );
}
