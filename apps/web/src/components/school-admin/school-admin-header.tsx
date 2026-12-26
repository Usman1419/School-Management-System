'use client';

import {
  ArrowUpRight,
  Bell,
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
import {
  SCHOOL_ADMIN_GROUPS,
  SCHOOL_ADMIN_TOP_NAV,
} from './school-admin-sidebar';

export function SchoolAdminHeader({
  title,
  onMenuClick,
}: {
  title: string;
  onMenuClick: () => void;
}) {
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
    () => [
      ...SCHOOL_ADMIN_TOP_NAV,
      ...SCHOOL_ADMIN_GROUPS.flatMap((g) => g.items),
    ],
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
    <header className="sticky top-0 z-30 flex h-[68px] shrink-0 items-center justify-between gap-4 border-b border-border bg-background/95 px-4 backdrop-blur sm:px-7">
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
              href="/school-admin"
              className="transition-colors hover:text-foreground"
            >
              {schoolSetup.schoolName}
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

      <div className="flex items-center gap-2 sm:gap-3">
        {/* Search */}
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
            aria-label="Search school modules or students"
            placeholder="Search modules or students..."
            className="h-9 w-60 rounded-lg border border-border bg-muted/40 pl-9 pr-3 text-xs text-foreground placeholder:text-muted-foreground outline-none transition focus:border-ring focus:bg-background lg:w-64"
          />

          {searchOpen && searchQuery.trim() !== '' ? (
            <div className="absolute right-0 mt-2 w-80 rounded-xl border border-border bg-card p-2 shadow-lg">
              {searchResults.pages.length === 0 &&
              searchResults.students.length === 0 ? (
                <p className="px-3 py-4 text-center text-xs text-muted-foreground">
                  No matching modules or students.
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
                            router.push(`/school-admin/students/${stu.id}`);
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
            aria-label="School alerts"
            aria-expanded={notifOpen}
            onClick={() => {
              setNotifOpen((p) => !p);
              setProfileOpen(false);
            }}
            className="relative"
          >
            <Bell className="h-4 w-4" />
            {pendingLeaves.length > 0 ? (
              <span
                aria-hidden="true"
                className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-primary"
              />
            ) : null}
          </Button>

          {notifOpen ? (
            <div className="absolute right-0 mt-2 w-80 rounded-xl border border-border bg-card p-3 shadow-lg">
              <p className="border-b border-border pb-2 text-xs font-semibold text-foreground">
                School Alerts ({pendingLeaves.length} pending leaves)
              </p>
              <ul className="my-2 space-y-1.5 text-xs">
                {pendingLeaves.slice(0, 2).map((lv) => (
                  <li
                    key={lv.id}
                    className="rounded-lg border border-border/60 bg-muted/20 p-2"
                  >
                    <p className="font-medium text-foreground">
                      Leave request: {lv.applicantName}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {lv.classOrRole} · {lv.fromDate}
                    </p>
                  </li>
                ))}
                {notices.slice(0, 1).map((not) => (
                  <li
                    key={not.id}
                    className="rounded-lg border border-border/60 bg-muted/20 p-2"
                  >
                    <p className="font-medium text-foreground">
                      Notice: {not.title}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {not.publishedAt}
                    </p>
                  </li>
                ))}
              </ul>
              <Link
                href="/school-admin/leave-requests"
                onClick={() => setNotifOpen(false)}
                className="block rounded-md border border-border py-1.5 text-center text-xs font-medium text-foreground hover:bg-accent"
              >
                Review Leave Requests
              </Link>
            </div>
          ) : null}
        </div>

        {/* Principal Menu */}
        <div ref={profileRef} className="relative border-l border-border pl-3">
          <button
            type="button"
            aria-label="Principal menu"
            aria-expanded={profileOpen}
            onClick={() => {
              setProfileOpen((p) => !p);
              setNotifOpen(false);
            }}
            className="flex items-center gap-2 rounded-lg px-1.5 py-1 transition-colors hover:bg-accent"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary text-[11px] font-semibold text-foreground">
              P
            </div>
            <span className="hidden text-xs font-medium text-foreground sm:inline">
              Principal
            </span>
            <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
          </button>

          {profileOpen ? (
            <div className="absolute right-0 mt-2 w-56 rounded-xl border border-border bg-card p-1.5 shadow-lg">
              <div className="border-b border-border px-2.5 py-2">
                <p className="text-xs font-semibold text-foreground">
                  Principal Office
                </p>
                <p className="text-[11px] text-muted-foreground">
                  {schoolSetup.schoolName}, {schoolSetup.location}
                </p>
              </div>
              <div className="py-1">
                <Link
                  href="/school-admin/school-setup"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2 rounded-md px-2.5 py-1.5 text-xs font-medium text-foreground hover:bg-accent"
                >
                  <Settings className="h-3.5 w-3.5 text-muted-foreground" />
                  School Setup
                </Link>
                <Link
                  href="/school-admin/subscription"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2 rounded-md px-2.5 py-1.5 text-xs font-medium text-foreground hover:bg-accent"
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
