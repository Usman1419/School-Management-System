'use client';

import { usePathname } from 'next/navigation';
import { useState, type ReactNode } from 'react';
import { SchoolAdminHeader } from './school-admin-header';
import { SchoolAdminSidebar } from './school-admin-sidebar';

const SCHOOL_ROUTE_TITLES: Record<string, string> = {
  'school-admin': 'Dashboard',
  chat: 'Chat',
  'gate-attendance': 'Gate Attendance',
  attendance: 'Attendance Register',
  'diary-homework': 'Diary and Homework',
  'leave-requests': 'Leave Requests',
  notices: 'Notices',
  students: 'Students and ID Cards',
  parents: 'Parents App',
  teachers: 'Teachers and Staff',
  fees: 'Fees',
  exams: 'Exams and Results',
  classes: 'Classes and Subjects',
  messages: 'Sent Messages',
  'school-setup': 'School Setup',
  subscription: 'Subscription',
};

export function SchoolAdminShell({ children }: { children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();
  const segments = pathname.split('/').filter(Boolean);
  const section = segments.at(-1) ?? 'school-admin';
  const isClassDetail =
    segments[0] === 'school-admin' &&
    segments[1] === 'classes' &&
    segments.length === 3;
  const isNewStudent =
    segments[0] === 'school-admin' &&
    segments[1] === 'students' &&
    section === 'new';
  const isStudentDetail =
    segments[0] === 'school-admin' &&
    segments[1] === 'students' &&
    segments.length === 3 &&
    section !== 'new';
  const isNewTeacher =
    segments[0] === 'school-admin' &&
    segments[1] === 'teachers' &&
    section === 'new';
  const isTeacherDetail =
    segments[0] === 'school-admin' &&
    segments[1] === 'teachers' &&
    segments.length === 3 &&
    section !== 'new';
  const pageTitle = isClassDetail
    ? 'Class Details'
    : isNewStudent
      ? 'Student Admission'
      : isStudentDetail
        ? 'Student Profile'
        : isNewTeacher
          ? 'Add Teacher / Staff'
          : isTeacherDetail
            ? 'Employee Profile'
            : (SCHOOL_ROUTE_TITLES[section] ?? 'School Admin');

  return (
    <div className="flex min-h-screen bg-muted/20 text-foreground">
      <SchoolAdminSidebar
        mobileOpen={mobileOpen}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((p) => !p)}
        onClose={() => setMobileOpen(false)}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <SchoolAdminHeader
          title={pageTitle}
          onMenuClick={() => setMobileOpen(true)}
        />
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto w-full max-w-[1440px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
