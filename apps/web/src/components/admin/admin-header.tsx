'use client';

import {
  ArrowUpRight,
  Bell,
  Building2,
  Check,
  ChevronDown,
  Menu,
  Search,
  Settings,
  UserCircle2,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { useAdminStore } from '@/features/admin/context/admin-store-context';
import {
  INITIAL_NOTIFICATIONS,
  type AdminNotificationItem,
} from '@/features/admin/data/admin-mock-data';
import {
  ADMIN_SYSTEM_NAV,
  ADMIN_WORKSPACE_NAV,
} from './admin-sidebar';

interface AdminHeaderProps {
  title: string;
  breadcrumb?: string;
  onMenuClick: () => void;
}

export function AdminHeader({
  title,
  breadcrumb = 'Platform',
  onMenuClick,
}: AdminHeaderProps) {
  const router = useRouter();
  const { institutions } = useAdminStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifications, setNotifications] = useState<AdminNotificationItem[]>(
    INITIAL_NOTIFICATIONS,
  );

  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      const target = event.target as Node;
      if (searchRef.current && !searchRef.current.contains(target)) {
        setSearchOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(target)) {
        setProfileOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setSearchOpen(false);
        setNotifOpen(false);
        setProfileOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const unreadCount = notifications.filter((item) => !item.read).length;

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return { pages: [], institutions: [] };

    const allNav = [...ADMIN_WORKSPACE_NAV, ...ADMIN_SYSTEM_NAV];
    const pages = allNav
      .filter((item) => item.label.toLowerCase().includes(q))
      .slice(0, 4);
    const institutionsList = institutions
      .filter(
        (inst) =>
          inst.name.toLowerCase().includes(q) ||
          inst.code.toLowerCase().includes(q),
      )
      .slice(0, 3);

    return { pages, institutions: institutionsList };
  }, [searchQuery, institutions]);

  function handleMarkAllRead() {
    setNotifications((prev) => prev.map((item) => ({ ...item, read: true })));
  }

  return (
    <header className="sticky top-0 z-30 flex h-[68px] shrink-0 items-center justify-between gap-4 border-b border-border bg-background/95 px-4 backdrop-blur sm:px-7">
      {/* Left: Mobile Menu + Breadcrumbs + Title */}
      <div className="flex min-w-0 items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          onClick={onMenuClick}
          aria-label="Open navigation"
          className="lg:hidden"
        >
          <Menu className="h-4 w-4" />
        </Button>

        <div className="min-w-0">
          <nav
            aria-label="Breadcrumb"
            className="hidden items-center gap-1.5 text-[11px] text-muted-foreground sm:flex"
          >
            <Link
              href="/admin"
              className="transition-colors hover:text-foreground"
            >
              {breadcrumb}
            </Link>
            <span>/</span>
            <span className="truncate font-medium text-foreground">
              {title}
            </span>
          </nav>
          <h1 className="truncate text-base font-semibold tracking-tight text-foreground">
            {title}
          </h1>
        </div>
      </div>

      {/* Right: Search, Notifications, Profile Menu */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Global Search */}
        <div ref={searchRef} className="relative hidden md:block">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
          />
          <input
            type="search"
            value={searchQuery}
            onFocus={() => setSearchOpen(true)}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setSearchOpen(true);
            }}
            aria-label="Search platform"
            placeholder="Search pages or institutions..."
            className="h-9 w-60 rounded-lg border border-border bg-muted/40 pl-9 pr-3 text-xs text-foreground placeholder:text-muted-foreground outline-none transition focus:border-ring focus:bg-background lg:w-64"
          />

          {searchOpen && searchQuery.trim() !== '' ? (
            <div className="absolute right-0 mt-2 w-80 rounded-xl border border-border bg-card p-2 shadow-lg">
              {searchResults.pages.length === 0 &&
              searchResults.institutions.length === 0 ? (
                <p className="px-3 py-4 text-center text-xs text-muted-foreground">
                  No matching pages or institutions.
                </p>
              ) : (
                <div className="space-y-2">
                  {searchResults.pages.length > 0 ? (
                    <div>
                      <p className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                        Pages
                      </p>
                      {searchResults.pages.map((page) => (
                        <button
                          key={page.href}
                          type="button"
                          onClick={() => {
                            setSearchOpen(false);
                            setSearchQuery('');
                            router.push(page.href);
                          }}
                          className="flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-left text-xs font-medium text-foreground hover:bg-accent"
                        >
                          <span>{page.label}</span>
                          <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground" />
                        </button>
                      ))}
                    </div>
                  ) : null}

                  {searchResults.institutions.length > 0 ? (
                    <div>
                      <p className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                        Institutions
                      </p>
                      {searchResults.institutions.map((inst) => (
                        <button
                          key={inst.id}
                          type="button"
                          onClick={() => {
                            setSearchOpen(false);
                            setSearchQuery('');
                            router.push(`/admin/institutions/${inst.id}`);
                          }}
                          className="flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-left text-xs hover:bg-accent"
                        >
                          <span className="flex items-center gap-2 font-medium text-foreground">
                            <Building2 className="h-3.5 w-3.5 text-muted-foreground" />
                            {inst.name}
                          </span>
                          <span className="text-[11px] text-muted-foreground">
                            {inst.type}
                          </span>
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>
              )}
            </div>
          ) : null}
        </div>

        {/* Notifications Dropdown */}
        <div ref={notifRef} className="relative">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Notifications"
            aria-expanded={notifOpen}
            onClick={() => {
              setNotifOpen((prev) => !prev);
              setProfileOpen(false);
            }}
            className="relative"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 ? (
              <span
                aria-hidden="true"
                className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-primary"
              />
            ) : null}
          </Button>

          {notifOpen ? (
            <div className="absolute right-0 mt-2 w-80 rounded-xl border border-border bg-card p-3 shadow-lg">
              <div className="flex items-center justify-between border-b border-border pb-2">
                <span className="text-xs font-semibold text-foreground">
                  Notifications ({unreadCount} unread)
                </span>
                {unreadCount > 0 ? (
                  <button
                    type="button"
                    onClick={handleMarkAllRead}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground hover:text-foreground"
                  >
                    <Check className="h-3 w-3" />
                    Mark all read
                  </button>
                ) : null}
              </div>

              <ul className="my-2 max-h-64 space-y-1.5 overflow-y-auto">
                {notifications.map((item) => (
                  <li
                    key={item.id}
                    className="rounded-lg border border-border/60 bg-muted/20 p-2.5 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-foreground">
                        {item.title}
                      </span>
                      {!item.read ? (
                        <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                      ) : null}
                    </div>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">
                      {item.message}
                    </p>
                    <p className="mt-1 text-[10px] text-muted-foreground">
                      {item.createdAt}
                    </p>
                  </li>
                ))}
              </ul>

              <Link
                href="/admin/notifications"
                onClick={() => setNotifOpen(false)}
                className="block rounded-md border border-border py-1.5 text-center text-xs font-medium text-foreground transition-colors hover:bg-accent"
              >
                View all notifications
              </Link>
            </div>
          ) : null}
        </div>

        {/* Profile Menu */}
        <div ref={profileRef} className="relative border-l border-border pl-3">
          <button
            type="button"
            aria-label="Profile menu"
            aria-expanded={profileOpen}
            onClick={() => {
              setProfileOpen((prev) => !prev);
              setNotifOpen(false);
            }}
            className="flex items-center gap-2 rounded-lg px-1.5 py-1 transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary text-[11px] font-semibold text-foreground">
              SA
            </div>
            <span className="hidden text-xs font-medium text-foreground sm:inline">
              Super Admin
            </span>
            <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
          </button>

          {profileOpen ? (
            <div className="absolute right-0 mt-2 w-56 rounded-xl border border-border bg-card p-1.5 shadow-lg">
              <div className="border-b border-border px-2.5 py-2">
                <p className="text-xs font-semibold text-foreground">
                  Alex Morgan
                </p>
                <p className="text-[11px] text-muted-foreground">
                  superadmin@luminalms.io
                </p>
              </div>
              <div className="py-1">
                <Link
                  href="/admin/profile"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2 rounded-md px-2.5 py-1.5 text-xs font-medium text-foreground hover:bg-accent"
                >
                  <UserCircle2 className="h-3.5 w-3.5 text-muted-foreground" />
                  My Profile
                </Link>
                <Link
                  href="/admin/settings"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2 rounded-md px-2.5 py-1.5 text-xs font-medium text-foreground hover:bg-accent"
                >
                  <Settings className="h-3.5 w-3.5 text-muted-foreground" />
                  Platform Settings
                </Link>
              </div>
              <div className="border-t border-border pt-1">
                <Link
                  href="/"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center justify-between rounded-md px-2.5 py-1.5 text-xs font-medium text-muted-foreground hover:bg-accent hover:text-foreground"
                >
                  <span>Institution Dashboard</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
