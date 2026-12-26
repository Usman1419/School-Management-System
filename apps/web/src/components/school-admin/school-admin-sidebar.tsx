'use client';

import {
  Award,
  BellRing,
  BookOpen,
  CalendarCheck,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  CreditCard,
  DoorOpen,
  FileText,
  GraduationCap,
  LayoutDashboard,
  MessageSquare,
  Send,
  Settings,
  Smartphone,
  UserCheck,
  Users,
  Wallet,
  X,
  type LucideIcon,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { useSchoolAdminStore } from '@/features/school-admin/context/school-admin-store';
import { cn } from '@/lib/utils';

export interface SchoolNavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

export const SCHOOL_ADMIN_TOP_NAV: SchoolNavItem[] = [
  { label: 'Dashboard', href: '/school-admin', icon: LayoutDashboard },
  { label: 'Chat', href: '/school-admin/chat', icon: MessageSquare },
];

export const SCHOOL_ADMIN_GROUPS: {
  heading: string;
  items: SchoolNavItem[];
}[] = [
  {
    heading: 'EVERY DAY',
    items: [
      {
        label: 'Gate Attendance',
        href: '/school-admin/gate-attendance',
        icon: DoorOpen,
      },
      {
        label: 'Attendance Register',
        href: '/school-admin/attendance',
        icon: CalendarCheck,
      },
      {
        label: 'Diary and Homework',
        href: '/school-admin/diary-homework',
        icon: ClipboardList,
      },
      {
        label: 'Leave Requests',
        href: '/school-admin/leave-requests',
        icon: FileText,
      },
      {
        label: 'Notices',
        href: '/school-admin/notices',
        icon: BellRing,
      },
    ],
  },
  {
    heading: 'PEOPLE',
    items: [
      {
        label: 'Students and ID Cards',
        href: '/school-admin/students',
        icon: GraduationCap,
      },
      {
        label: 'Parents App',
        href: '/school-admin/parents',
        icon: Smartphone,
      },
      {
        label: 'Teachers and Staff',
        href: '/school-admin/teachers',
        icon: Users,
      },
    ],
  },
  {
    heading: 'STUDIES AND FEES',
    items: [
      {
        label: 'Fees',
        href: '/school-admin/fees',
        icon: Wallet,
      },
      {
        label: 'Exams and Results',
        href: '/school-admin/exams',
        icon: Award,
      },
      {
        label: 'Classes and Subjects',
        href: '/school-admin/classes',
        icon: BookOpen,
      },
    ],
  },
  {
    heading: 'SYSTEM',
    items: [
      {
        label: 'Sent Messages',
        href: '/school-admin/messages',
        icon: Send,
      },
      {
        label: 'School Setup',
        href: '/school-admin/school-setup',
        icon: Settings,
      },
      {
        label: 'Subscription',
        href: '/school-admin/subscription',
        icon: CreditCard,
      },
    ],
  },
];

interface SidebarContentProps {
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  onNavigate?: () => void;
}

function SidebarContent({
  collapsed = false,
  onToggleCollapse,
  onNavigate,
}: SidebarContentProps) {
  const pathname = usePathname();
  const { schoolSetup } = useSchoolAdminStore();

  const schoolInitial = schoolSetup.schoolName.trim()[0]?.toUpperCase() || 'D';

  return (
    <div className="flex h-full flex-col bg-card text-foreground">
      {/* Brand: Demo Public School, Khanpur */}
      <div
        className={cn(
          'flex h-[68px] items-center border-b border-border',
          collapsed ? 'justify-center px-2' : 'justify-between px-4',
        )}
      >
        <Link
          href="/school-admin"
          onClick={onNavigate}
          className="flex min-w-0 items-center gap-3 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-sm font-bold text-primary-foreground">
            {schoolInitial}
          </div>
          {!collapsed ? (
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold tracking-tight">
                {schoolSetup.schoolName}
              </p>
              <p className="truncate text-[11px] text-muted-foreground">
                {schoolSetup.location}
              </p>
            </div>
          ) : null}
        </Link>

        {onToggleCollapse && !collapsed ? (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Collapse sidebar"
            className="hidden h-7 w-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:inline-flex"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
        ) : null}
      </div>

      {onToggleCollapse && collapsed ? (
        <div className="hidden justify-center border-b border-border py-2 lg:flex">
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Expand sidebar"
            className="inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      ) : null}

      {/* Navigation */}
      <nav
        aria-label="School Admin navigation"
        className="flex-1 space-y-4 overflow-y-auto px-3 py-4"
      >
        <div className="space-y-1">
          {SCHOOL_ADMIN_TOP_NAV.map(({ label, href, icon: Icon }) => {
            const active =
              href === '/school-admin'
                ? pathname === href
                : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                onClick={onNavigate}
                title={collapsed ? label : undefined}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2 text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  collapsed && 'justify-center px-2',
                  active
                    ? 'bg-primary text-primary-foreground shadow-xs'
                    : 'text-muted-foreground hover:bg-accent hover:text-foreground',
                )}
              >
                <Icon className="h-[17px] w-[17px] shrink-0" />
                {!collapsed ? <span className="truncate">{label}</span> : null}
              </Link>
            );
          })}
        </div>

        {SCHOOL_ADMIN_GROUPS.map((group) => (
          <div key={group.heading} className="space-y-1 border-t border-border pt-3">
            {!collapsed ? (
              <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                {group.heading}
              </p>
            ) : null}
            {group.items.map(({ label, href, icon: Icon }) => {
              const active = pathname.startsWith(href);
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={onNavigate}
                  title={collapsed ? label : undefined}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'flex items-center gap-3 rounded-lg px-3 py-2 text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                    collapsed && 'justify-center px-2',
                    active
                      ? 'bg-primary text-primary-foreground shadow-xs'
                      : 'text-muted-foreground hover:bg-accent hover:text-foreground',
                  )}
                >
                  <Icon className="h-[17px] w-[17px] shrink-0" />
                  {!collapsed ? (
                    <span className="truncate">{label}</span>
                  ) : null}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Bottom Principal Card */}
      <div className="border-t border-border p-3">
        <Link
          href="/school-admin/school-setup"
          onClick={onNavigate}
          title={collapsed ? 'Principal · School Setup' : undefined}
          className={cn(
            'flex items-center gap-3 rounded-lg bg-muted/60 p-2.5 transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
            collapsed && 'justify-center p-2',
          )}
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-background text-xs font-semibold text-foreground shadow-2xs">
            <UserCheck className="h-4 w-4" />
          </div>
          {!collapsed ? (
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-foreground">
                Principal Office
              </p>
              <p className="truncate text-[11px] text-muted-foreground">
                {schoolSetup.academicYear}
              </p>
            </div>
          ) : null}
        </Link>
      </div>
    </div>
  );
}

export function SchoolAdminSidebar({
  mobileOpen,
  collapsed,
  onToggleCollapse,
  onClose,
}: {
  mobileOpen: boolean;
  collapsed: boolean;
  onToggleCollapse: () => void;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!mobileOpen) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen, onClose]);

  return (
    <>
      <aside
        className={cn(
          'hidden shrink-0 border-r border-border bg-card transition-all duration-200 lg:block',
          collapsed ? 'w-[72px]' : 'w-[264px]',
        )}
      >
        <div className="sticky top-0 h-screen">
          <SidebarContent
            collapsed={collapsed}
            onToggleCollapse={onToggleCollapse}
          />
        </div>
      </aside>

      {mobileOpen ? (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="School Admin navigation"
        >
          <button
            type="button"
            className="absolute inset-0 bg-black/30 backdrop-blur-[1px]"
            onClick={onClose}
            aria-label="Close navigation backdrop"
          />
          <div className="relative z-10 h-full w-[280px] max-w-[85vw] shadow-xl">
            <button
              type="button"
              onClick={onClose}
              aria-label="Close navigation"
              className="absolute right-3 top-5 z-20 rounded-md p-1 text-muted-foreground hover:bg-accent hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
            <SidebarContent onNavigate={onClose} />
          </div>
        </div>
      ) : null}
    </>
  );
}
