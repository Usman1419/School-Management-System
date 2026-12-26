'use client';

import {
  Award,
  BellRing,
  BookOpen,
  CalendarCheck,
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
import { useSchoolAdminStore } from '@/features/school-admin/context/school-admin-store';
import { cn } from '@/lib/utils';

export interface RootNavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

export const ROOT_SIDEBAR_GROUPS: {
  heading: string;
  items: RootNavItem[];
}[] = [
  {
    heading: 'Main',
    items: [
      { label: 'Dashboard', href: '/', icon: LayoutDashboard },
      { label: 'Chat', href: '/chat', icon: MessageSquare },
    ],
  },
  {
    heading: 'Every Day',
    items: [
      { label: 'Gate Attendance', href: '/gate-attendance', icon: DoorOpen },
      {
        label: 'Attendance Register',
        href: '/attendance',
        icon: CalendarCheck,
      },
      { label: 'Diary and Homework', href: '/diary', icon: ClipboardList },
      { label: 'Leave Requests', href: '/leave-requests', icon: FileText },
      { label: 'Notices', href: '/notices', icon: BellRing },
    ],
  },
  {
    heading: 'People',
    items: [
      {
        label: 'Students and ID Cards',
        href: '/students',
        icon: GraduationCap,
      },
      { label: 'Parents App', href: '/parents', icon: Smartphone },
      { label: 'Teachers and Staff', href: '/teachers', icon: Users },
    ],
  },
  {
    heading: 'Studies and Fees',
    items: [
      { label: 'Fees', href: '/fees', icon: Wallet },
      { label: 'Exams and Results', href: '/exams', icon: Award },
      { label: 'Classes and Subjects', href: '/classes', icon: BookOpen },
    ],
  },
  {
    heading: 'System',
    items: [
      { label: 'Sent Messages', href: '/messages', icon: Send },
      { label: 'School Setup', href: '/school-setup', icon: Settings },
      { label: 'Subscription', href: '/subscription', icon: CreditCard },
    ],
  },
];

interface AppSidebarProps {
  mobileOpen: boolean;
  onClose: () => void;
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { schoolSetup } = useSchoolAdminStore();
  const initial = schoolSetup.schoolName.trim()[0]?.toUpperCase() || 'D';

  return (
    <div className="flex h-full flex-col bg-card text-foreground">
      {/* Brand: Demo Public School, Khanpur */}
      <div className="flex h-14 items-center justify-between border-b border-border px-4">
        <Link
          href="/"
          onClick={onNavigate}
          className="flex min-w-0 items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-xs font-bold text-primary-foreground">
            {initial}
          </div>
          <div className="min-w-0 flex-col">
            <span className="block truncate text-sm font-semibold leading-none tracking-tight">
              {schoolSetup.schoolName}
            </span>
            <span className="mt-0.5 block truncate text-[11px] text-muted-foreground">
              {schoolSetup.location}
            </span>
          </div>
        </Link>
      </div>

      {/* Navigation */}
      <nav
        aria-label="Main navigation"
        className="flex-1 space-y-4 overflow-y-auto p-3"
      >
        {ROOT_SIDEBAR_GROUPS.map((group, idx) => (
          <div
            key={group.heading}
            className={cn(
              'space-y-1',
              idx > 0 && 'border-t border-border pt-3',
            )}
          >
            <p className="px-2.5 pb-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              {group.heading}
            </p>
            {group.items.map(({ label, href, icon: Icon }) => {
              const isActive =
                href === '/' ? pathname === '/' : pathname.startsWith(href);
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={onNavigate}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'flex items-center gap-2.5 rounded-md px-2.5 py-2 text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                    isActive
                      ? 'bg-primary text-primary-foreground shadow-2xs'
                      : 'text-muted-foreground hover:bg-accent hover:text-foreground',
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{label}</span>
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Bottom Principal Profile */}
      <div className="border-t border-border p-3">
        <Link
          href="/school-setup"
          onClick={onNavigate}
          className="flex items-center gap-2.5 rounded-md px-2 py-1.5 transition-colors hover:bg-accent"
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-semibold text-foreground">
            <UserCheck className="h-4 w-4" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-foreground">
              Principal Office
            </p>
            <p className="truncate text-xs text-muted-foreground">
              {schoolSetup.academicYear}
            </p>
          </div>
        </Link>
      </div>
    </div>
  );
}

export function AppSidebar({ mobileOpen, onClose }: AppSidebarProps) {
  return (
    <>
      <aside className="hidden w-64 shrink-0 border-r border-border bg-card lg:block">
        <div className="sticky top-0 h-screen">
          <SidebarContent />
        </div>
      </aside>

      {mobileOpen ? (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div
            className="fixed inset-0 bg-foreground/20 backdrop-blur-[1px]"
            onClick={onClose}
            aria-hidden="true"
          />
          <div className="relative z-10 flex h-full w-64 max-w-[80vw] flex-col border-r border-border bg-card shadow-lg">
            <button
              type="button"
              onClick={onClose}
              aria-label="Close navigation menu"
              className="absolute right-3 top-3.5 rounded-md p-1 text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
