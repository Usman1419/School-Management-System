'use client';

import {
  ArrowUpRight,
  Bell,
  Building2,
  ChevronDown,
  GraduationCap,
  Menu,
  Search,
  Settings,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { useSchoolAdminStore } from '@/features/school-admin/context/school-admin-store';
import { ROOT_SIDEBAR_GROUPS } from './app-sidebar';

interface AppHeaderProps {
  title: string;
  breadcrumb?: string;
  onMenuClick: () => void;
}

export function AppHeader({
  title,
  breadcrumb,
  onMenuClick,
}: AppHeaderProps) {
  const router = useRouter();
  const { schoolSetup, students, leaveRequests, notices } =
    useSchoolAdminStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      const target = e.target as Node;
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
    function handleEscape(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setNotifOpen(false);
        setProfileOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const allNavItems = useMemo(
    () => ROOT_SIDEBAR_GROUPS.flatMap((g) => g.items),
    [],
  );

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return { pages: [], students: [] };
    return {
      pages: allNavItems
        .filter((item) => item.label.toLowerCase().includes(q))
        .slice(0, 4),
      students: students
        .filter(
          (s) =>
            s.fullName.toLowerCase().includes(q) ||
            s.admissionNo.toLowerCase().includes(q),
        )
        .slice(0, 3),
    };
  }, [searchQuery, allNavItems, students]);

  const pendingLeaves = leaveRequests.filter((l) => l.status === 'Pending');

  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-border bg-background/95 px-4 backdrop-blur-xs sm:px-6">
      {/* Left: Mobile Menu + Title / Breadcrumb */}
      <div className="flex min-w-0 items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
          className="lg:hidden"
        >
          <Menu className="h-4 w-4" />
        </Button>

        <div className="flex min-w-0 items-center gap-2 text-sm">
          {breadcrumb ? (
            <>
              <Link
                href="/"
                className="hidden text-muted-foreground hover:text-foreground sm:inline"
              >
                {breadcrumb}
              </Link>
              <span className="hidden text-muted-foreground/60 sm:inline">
                /
              </span>
            </>
          ) : null}
          <h1 className="truncate font-semibold text-foreground">{title}</h1>
        </div>
      </div>

      {/* Right: School Badge, Search, Notifications, Principal Menu */}
      <div className="flex items-center gap-2">
        <Link
          href="/school-setup"
          className="hidden h-8 items-center gap-2 rounded-md border border-border bg-card px-2.5 text-xs font-medium text-foreground shadow-2xs transition-colors hover:bg-accent md:inline-flex"
        >
          <Building2 className="h-3.5 w-3.5 text-muted-foreground" />
          <span>
            {schoolSetup.schoolName}, {schoolSetup.location}
          </span>
        </Link>

        {/* Search */}
        <div ref={searchRef} className="relative hidden sm:block">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground"
          />
          <input
            type="search"
            value={searchQuery}
            onFocus={() => setSearchOpen(true)}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setSearchOpen(true);
            }}
            aria-label="Search modules or students"
            placeholder="Search modules or students..."
            className="h-8 w-44 rounded-md border border-border bg-muted/40 pl-8 pr-3 text-xs text-foreground placeholder:text-muted-foreground focus:border-ring focus:bg-background focus:outline-none lg:w-56"
          />

          {searchOpen && searchQuery.trim() !== '' ? (
            <div className="absolute right-0 mt-2 w-72 rounded-xl border border-border bg-card p-2 shadow-lg">
              {searchResults.pages.length === 0 &&
              searchResults.students.length === 0 ? (
                <p className="px-3 py-4 text-center text-xs text-muted-foreground">
                  No matching pages or students.
                </p>
              ) : (
                <div className="space-y-2">
                  {searchResults.pages.length > 0 ? (
                    <div>
                      <p className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                        Sections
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

                  {searchResults.students.length > 0 ? (
                    <div>
                      <p className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                        Students
                      </p>
                      {searchResults.students.map((stu) => (
                        <button
                          key={stu.id}
                          type="button"
                          onClick={() => {
                            setSearchOpen(false);
                            setSearchQuery('');
                            router.push(`/students/${stu.id}`);
                          }}
                          className="flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-left text-xs hover:bg-accent"
                        >
                          <span className="flex items-center gap-2 font-medium text-foreground">
                            <GraduationCap className="h-3.5 w-3.5 text-muted-foreground" />
                            {stu.fullName}
                          </span>
                          <span className="text-[11px] text-muted-foreground">
                            {stu.className}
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

        {/* Notifications */}
        <div ref={notifRef} className="relative">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Notifications"
            onClick={() => {
              setNotifOpen((p) => !p);
              setProfileOpen(false);
            }}
            className="relative h-8 w-8"
          >
            <Bell className="h-4 w-4 text-muted-foreground" />
            {pendingLeaves.length > 0 ? (
              <span
                aria-hidden="true"
                className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-primary"
              />
            ) : null}
          </Button>

          {notifOpen ? (
            <div className="absolute right-0 mt-2 w-72 rounded-xl border border-border bg-card p-3 shadow-lg">
              <p className="border-b border-border pb-2 text-xs font-semibold">
                School Alerts ({pendingLeaves.length} pending leaves)
              </p>
              <ul className="my-2 space-y-1.5 text-xs">
                {pendingLeaves.slice(0, 2).map((lv) => (
                  <li
                    key={lv.id}
                    className="rounded-md border border-border/60 bg-muted/20 p-2"
                  >
                    <p className="font-medium text-foreground">
                      {lv.applicantName} ({lv.applicantType})
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {lv.fromDate}
                    </p>
                  </li>
                ))}
                {notices.slice(0, 1).map((n) => (
                  <li
                    key={n.id}
                    className="rounded-md border border-border/60 bg-muted/20 p-2"
                  >
                    <p className="font-medium text-foreground">{n.title}</p>
                  </li>
                ))}
              </ul>
              <Link
                href="/leave-requests"
                onClick={() => setNotifOpen(false)}
                className="block rounded-md border border-border py-1.5 text-center text-xs font-medium hover:bg-accent"
              >
                Review Leave Requests
              </Link>
            </div>
          ) : null}
        </div>

        {/* Principal Profile Menu */}
        <div ref={profileRef} className="relative">
          <button
            type="button"
            aria-label="Principal profile menu"
            onClick={() => {
              setProfileOpen((p) => !p);
              setNotifOpen(false);
            }}
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border bg-card px-2 text-xs font-medium text-foreground transition-colors hover:bg-accent"
          >
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-secondary text-[10px] font-semibold">
              P
            </span>
            <span className="hidden sm:inline">Principal</span>
            <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
          </button>

          {profileOpen ? (
            <div className="absolute right-0 mt-2 w-52 rounded-xl border border-border bg-card p-1.5 shadow-lg">
              <div className="border-b border-border px-2.5 py-2">
                <p className="text-xs font-semibold">Principal Office</p>
                <p className="text-[11px] text-muted-foreground">
                  {schoolSetup.schoolName}
                </p>
              </div>
              <div className="py-1">
                <Link
                  href="/school-setup"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2 rounded-md px-2.5 py-1.5 text-xs hover:bg-accent"
                >
                  <Settings className="h-3.5 w-3.5 text-muted-foreground" />
                  School Setup
                </Link>
                <Link
                  href="/subscription"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2 rounded-md px-2.5 py-1.5 text-xs hover:bg-accent"
                >
                  <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground" />
                  Subscription
                </Link>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
