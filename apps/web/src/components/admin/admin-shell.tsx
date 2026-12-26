'use client';

import { usePathname } from 'next/navigation';
import { useState, type ReactNode } from 'react';
import { AdminHeader } from './admin-header';
import { AdminSidebar } from './admin-sidebar';

const ROUTE_TITLES: Record<string, string> = {
  admin: 'Dashboard',
  institutions: 'Institutions',
  users: 'Users',
  plans: 'Plans',
  subscriptions: 'Subscriptions',
  payments: 'Payments',
  reports: 'Reports & Analytics',
  'activity-logs': 'Activity Logs',
  notifications: 'Notifications',
  announcements: 'Announcements',
  settings: 'Platform Settings',
  profile: 'My Profile',
  new: 'Add Institution',
};

export function AdminShell({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();
  const segments = pathname.split('/').filter(Boolean);
  const section = segments.at(-1) ?? 'admin';
  const isInstitutionDetail =
    segments[0] === 'admin' &&
    segments[1] === 'institutions' &&
    segments.length === 3 &&
    section !== 'new';
  const isPlanDetail =
    segments[0] === 'admin' &&
    segments[1] === 'plans' &&
    segments.length === 3 &&
    section !== 'new';
  const isNewPlan =
    segments[0] === 'admin' &&
    segments[1] === 'plans' &&
    section === 'new';
  const pageTitle = isInstitutionDetail
    ? 'Institution Details'
    : isPlanDetail
      ? 'Plan Details'
      : isNewPlan
        ? 'Create Plan'
        : (ROUTE_TITLES[section] ?? title);

  return (
    <div className="flex min-h-screen bg-muted/20 text-foreground">
      <AdminSidebar
        mobileOpen={mobileOpen}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((prev) => !prev)}
        onClose={() => setMobileOpen(false)}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <AdminHeader
          title={pageTitle}
          breadcrumb="Platform"
          onMenuClick={() => setMobileOpen(true)}
        />
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto w-full max-w-[1440px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
