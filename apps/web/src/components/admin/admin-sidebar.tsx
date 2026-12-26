'use client';

import {
  Activity,
  Bell,
  Building2,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  FileBarChart,
  Layers3,
  LayoutDashboard,
  Megaphone,
  Settings,
  ShieldCheck,
  UserCircle2,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { cn } from '@/lib/utils';

export const ADMIN_WORKSPACE_NAV = [
  { label: 'Dashboard', href: '/admin', icon: LayoutDashboard },
  { label: 'Institutions', href: '/admin/institutions', icon: Building2 },
  { label: 'Users', href: '/admin/users', icon: Users },
  { label: 'Plans', href: '/admin/plans', icon: Layers3 },
  { label: 'Subscriptions', href: '/admin/subscriptions', icon: CreditCard },
  { label: 'Payments', href: '/admin/payments', icon: Wallet },
  { label: 'Reports & Analytics', href: '/admin/reports', icon: FileBarChart },
  { label: 'Activity Logs', href: '/admin/activity-logs', icon: Activity },
  { label: 'Notifications', href: '/admin/notifications', icon: Bell },
  { label: 'Announcements', href: '/admin/announcements', icon: Megaphone },
] as const;

export const ADMIN_SYSTEM_NAV = [
  { label: 'Platform Settings', href: '/admin/settings', icon: Settings },
  { label: 'My Profile', href: '/admin/profile', icon: UserCircle2 },
] as const;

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

  return (
    <div className="flex h-full flex-col bg-card text-foreground">
      {/* Brand */}
      <div
        className={cn(
          'flex h-[68px] items-center border-b border-border',
          collapsed ? 'justify-center px-2' : 'justify-between px-4',
        )}
      >
        <Link
          href="/admin"
          onClick={onNavigate}
          className="flex items-center gap-3 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <ShieldCheck className="h-5 w-5" />
          </div>
          {!collapsed ? (
            <div>
              <p className="text-sm font-semibold tracking-tight">Lumina LMS</p>
              <p className="text-[11px] text-muted-foreground">
                Super Admin
              </p>
            </div>
          ) : null}
        </Link>

        {onToggleCollapse && !collapsed ? (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Collapse sidebar"
            className="hidden h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:inline-flex"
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
        aria-label="Super Admin navigation"
        className="flex-1 space-y-1 overflow-y-auto px-3 py-4"
      >
        {!collapsed ? (
          <p className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Workspace
          </p>
        ) : null}

        {ADMIN_WORKSPACE_NAV.map(({ label, href, icon: Icon }) => {
          const active =
            href === '/admin' ? pathname === href : pathname.startsWith(href);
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

        <div className="!mt-5 border-t border-border pt-4">
          {!collapsed ? (
            <p className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              System
            </p>
          ) : null}

          {ADMIN_SYSTEM_NAV.map(({ label, href, icon: Icon }) => {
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
                {!collapsed ? <span className="truncate">{label}</span> : null}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Bottom Profile Card */}
      <div className="border-t border-border p-3">
        <Link
          href="/admin/profile"
          onClick={onNavigate}
          title={collapsed ? 'Super Admin Profile' : undefined}
          className={cn(
            'flex items-center gap-3 rounded-lg bg-muted/60 p-2.5 transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
            collapsed && 'justify-center p-2',
          )}
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-background text-xs font-semibold text-foreground shadow-2xs">
            SA
          </div>
          {!collapsed ? (
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-foreground">
                Alex Morgan
              </p>
              <p className="truncate text-[11px] text-muted-foreground">
                Super Admin
              </p>
            </div>
          ) : null}
        </Link>
      </div>
    </div>
  );
}

interface AdminSidebarProps {
  mobileOpen: boolean;
  collapsed: boolean;
  onToggleCollapse: () => void;
  onClose: () => void;
}

export function AdminSidebar({
  mobileOpen,
  collapsed,
  onToggleCollapse,
  onClose,
}: AdminSidebarProps) {
  useEffect(() => {
    if (!mobileOpen) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen, onClose]);

  return (
    <>
      <aside
        className={cn(
          'hidden shrink-0 border-r border-border bg-card transition-all duration-200 lg:block',
          collapsed ? 'w-[72px]' : 'w-[258px]',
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
          aria-label="Super Admin navigation"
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
              className="absolute right-3 top-5 z-20 rounded-md p-1 text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
