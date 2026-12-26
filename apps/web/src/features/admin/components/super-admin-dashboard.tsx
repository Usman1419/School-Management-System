'use client';

import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Building2,
  CheckCircle2,
  CreditCard,
  DollarSign,
  GraduationCap,
  Layers3,
  Megaphone,
  Plus,
  School,
  Settings,
  Users,
  Wallet,
  XCircle,
} from 'lucide-react';
import Link from 'next/link';
import { AdminBadge, type BadgeVariant } from '@/components/admin/ui/badge';
import { AdminPageHeader } from '@/components/admin/ui/page-header';
import { Button } from '@/components/ui/button';
import { useAdminStore } from '@/features/admin/context/admin-store-context';
import {
  INITIAL_ACTIVITY_LOGS,
  MONTHLY_REGISTRATIONS_MOCK,
  MONTHLY_REVENUE_MOCK,
  type InstitutionStatus,
} from '@/features/admin/data/admin-mock-data';
import { cn } from '@/lib/utils';

const STATUS_BADGE: Record<InstitutionStatus, BadgeVariant> = {
  Active: 'success',
  Suspended: 'danger',
  Archived: 'neutral',
};

const QUICK_ACTIONS = [
  {
    label: 'Add Institution',
    description: 'Onboard a new School or College',
    href: '/admin/institutions/new',
    icon: Plus,
  },
  {
    label: 'Manage Plans',
    description: 'Configure Starter, Growth & Enterprise',
    href: '/admin/plans',
    icon: Layers3,
  },
  {
    label: 'Subscriptions',
    description: 'Review renewals and trials',
    href: '/admin/subscriptions',
    icon: CreditCard,
  },
  {
    label: 'Payments',
    description: 'Inspect invoices and settlements',
    href: '/admin/payments',
    icon: Wallet,
  },
  {
    label: 'Post Announcement',
    description: 'Broadcast updates to institutions',
    href: '/admin/announcements',
    icon: Megaphone,
  },
  {
    label: 'Platform Settings',
    description: 'Configure global SaaS defaults',
    href: '/admin/settings',
    icon: Settings,
  },
] as const;

export function SuperAdminDashboard() {
  const { institutions } = useAdminStore();

  const totalInstitutions = institutions.length;
  const activeInstitutions = institutions.filter(
    (i) => i.status === 'Active',
  ).length;
  const suspendedInstitutions = institutions.filter(
    (i) => i.status === 'Suspended',
  ).length;
  const totalStudents = institutions.reduce(
    (sum, i) => sum + i.studentsCount,
    0,
  );
  const totalTeachers = institutions.reduce(
    (sum, i) => sum + i.teachersCount,
    0,
  );
  const activeSubscriptions = institutions.filter(
    (i) =>
      i.subscription.status === 'Active' ||
      i.subscription.status === 'Expiring Soon',
  ).length;
  const expiredSubscriptions = institutions.filter(
    (i) => i.subscription.status === 'Expired',
  ).length;
  const latestRevenue = MONTHLY_REVENUE_MOCK.at(-1)?.revenue ?? 0;

  const schoolsCount = institutions.filter(
    (i) => i.type === 'School',
  ).length;
  const collegesCount = institutions.filter(
    (i) => i.type === 'College',
  ).length;
  const schoolsPct =
    totalInstitutions > 0
      ? Math.round((schoolsCount / totalInstitutions) * 100)
      : 0;
  const collegesPct = totalInstitutions > 0 ? 100 - schoolsPct : 0;

  const subscriptionBreakdown = [
    {
      label: 'Active',
      count: institutions.filter((s) => s.subscription.status === 'Active')
        .length,
      color: 'bg-zinc-900',
    },
    {
      label: 'Trial',
      count: institutions.filter((s) => s.subscription.status === 'Trial')
        .length,
      color: 'bg-zinc-500',
    },
    {
      label: 'Expiring Soon',
      count: institutions.filter(
        (s) => s.subscription.status === 'Expiring Soon',
      ).length,
      color: 'bg-amber-500',
    },
    {
      label: 'Expired',
      count: institutions.filter((s) => s.subscription.status === 'Expired')
        .length,
      color: 'bg-rose-500',
    },
  ];
  const totalSubs = Math.max(1, institutions.length);

  const maxReg = Math.max(
    ...MONTHLY_REGISTRATIONS_MOCK.map((p) => p.schools + p.colleges),
  );
  const maxRev = Math.max(...MONTHLY_REVENUE_MOCK.map((p) => p.revenue));

  const kpiCards = [
    {
      label: 'Total Institutions',
      value: totalInstitutions.toLocaleString(),
      note: 'Schools and Colleges',
      icon: Building2,
    },
    {
      label: 'Active Institutions',
      value: activeInstitutions.toLocaleString(),
      note: 'Currently operational',
      icon: CheckCircle2,
    },
    {
      label: 'Suspended Institutions',
      value: suspendedInstitutions.toLocaleString(),
      note: 'Requires billing or review',
      icon: AlertTriangle,
    },
    {
      label: 'Total Students',
      value: totalStudents.toLocaleString(),
      note: 'Across all tenants',
      icon: GraduationCap,
    },
    {
      label: 'Total Teachers',
      value: totalTeachers.toLocaleString(),
      note: 'Active teaching staff',
      icon: Users,
    },
    {
      label: 'Active Subscriptions',
      value: activeSubscriptions.toLocaleString(),
      note: 'Within active billing term',
      icon: CreditCard,
    },
    {
      label: 'Expired Subscriptions',
      value: expiredSubscriptions.toLocaleString(),
      note: 'Pending renewal payment',
      icon: XCircle,
    },
    {
      label: 'Monthly Revenue',
      value: `$${latestRevenue.toLocaleString()}`,
      note: '+17.4% vs. last month',
      icon: DollarSign,
    },
  ];

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Overview"
        title="Platform Dashboard"
        description="Monitor Schools, Colleges, subscriptions, and revenue across the SaaS platform."
        actions={
          <Link href="/admin/institutions/new">
            <Button>
              <Plus className="h-4 w-4" />
              Add Institution
            </Button>
          </Link>
        }
      />

      {/* 8 Summary Cards */}
      <section
        aria-label="Platform summary metrics"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {kpiCards.map(({ label, value, note, icon: Icon }) => (
          <article
            key={label}
            className="rounded-xl border border-border bg-card p-5 shadow-2xs transition-shadow hover:shadow-xs"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-muted-foreground">
                {label}
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-muted/40 text-muted-foreground">
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
            <p className="mt-3 text-2xl font-semibold tracking-tight tabular-nums text-foreground">
              {value}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">{note}</p>
          </article>
        ))}
      </section>

      {/* Row 1 Charts: Institution Registrations + Revenue */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* Institution Registration Chart */}
        <div className="rounded-xl border border-border bg-card p-5 shadow-2xs">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-foreground">
                Institution Registrations
              </h3>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Monthly School &amp; College signups (last 6 months)
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-zinc-900" />
                Schools
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-zinc-400" />
                Colleges
              </span>
            </div>
          </div>

          <div className="mt-6 flex h-48 items-end gap-3 border-b border-border pb-3 sm:gap-5">
            {MONTHLY_REGISTRATIONS_MOCK.map((point) => {
              const total = point.schools + point.colleges;
              const schoolsH = Math.round((point.schools / maxReg) * 100);
              const collegesH = Math.round((point.colleges / maxReg) * 100);
              return (
                <div
                  key={point.month}
                  className="group flex h-full flex-1 flex-col items-center justify-end gap-1.5"
                >
                  <span className="text-[11px] font-medium text-muted-foreground group-hover:text-foreground">
                    {total}
                  </span>
                  <div className="flex h-36 w-full max-w-10 flex-col justify-end overflow-hidden rounded-t-md">
                    <div
                      style={{ height: `${collegesH}%` }}
                      className="w-full bg-zinc-400"
                      title={`${point.month} Colleges: ${point.colleges}`}
                    />
                    <div
                      style={{ height: `${schoolsH}%` }}
                      className="w-full bg-zinc-900"
                      title={`${point.month} Schools: ${point.schools}`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-2.5 flex items-center gap-3 sm:gap-5">
            {MONTHLY_REGISTRATIONS_MOCK.map((point) => (
              <div
                key={point.month}
                className="flex-1 text-center text-xs font-medium text-muted-foreground"
              >
                {point.month}
              </div>
            ))}
          </div>
        </div>

        {/* Revenue Chart */}
        <div className="rounded-xl border border-border bg-card p-5 shadow-2xs">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-foreground">
                Monthly Revenue
              </h3>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Recurring subscription revenue (USD)
              </p>
            </div>
            <AdminBadge variant="success">+100% 6m growth</AdminBadge>
          </div>

          <div className="mt-6 flex h-48 items-end gap-3 border-b border-border pb-3 sm:gap-5">
            {MONTHLY_REVENUE_MOCK.map((point) => {
              const heightPct = Math.round((point.revenue / maxRev) * 100);
              return (
                <div
                  key={point.month}
                  className="group flex h-full flex-1 flex-col items-center justify-end gap-1.5"
                >
                  <span className="text-[11px] font-medium text-muted-foreground group-hover:text-foreground">
                    ${Math.round(point.revenue / 1000)}k
                  </span>
                  <div className="flex h-36 w-full items-end justify-center">
                    <div
                      style={{ height: `${heightPct}%` }}
                      className="w-full max-w-10 rounded-t-md bg-zinc-900/90 transition-colors group-hover:bg-zinc-900"
                      title={`${point.month}: $${point.revenue.toLocaleString()}`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-2.5 flex items-center gap-3 sm:gap-5">
            {MONTHLY_REVENUE_MOCK.map((point) => (
              <div
                key={point.month}
                className="flex-1 text-center text-xs font-medium text-muted-foreground"
              >
                {point.month}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Row 2 Distributions + Quick Actions */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Subscription Distribution */}
        <div className="rounded-xl border border-border bg-card p-5 shadow-2xs">
          <h3 className="text-sm font-semibold text-foreground">
            Subscription Distribution
          </h3>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Current status across {institutions.length} tracked institutions
          </p>

          <div className="mt-5 flex h-3 w-full overflow-hidden rounded-full bg-muted">
            {subscriptionBreakdown.map((seg) => (
              <div
                key={seg.label}
                style={{ width: `${(seg.count / totalSubs) * 100}%` }}
                className={cn('h-full', seg.color)}
                title={`${seg.label}: ${seg.count}`}
              />
            ))}
          </div>

          <ul className="mt-5 space-y-2.5">
            {subscriptionBreakdown.map((seg) => (
              <li
                key={seg.label}
                className="flex items-center justify-between text-xs"
              >
                <span className="flex items-center gap-2 font-medium text-foreground">
                  <span className={cn('h-2.5 w-2.5 rounded-full', seg.color)} />
                  {seg.label}
                </span>
                <span className="font-semibold tabular-nums text-foreground">
                  {seg.count}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* School vs College Distribution */}
        <div className="rounded-xl border border-border bg-card p-5 shadow-2xs">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-foreground">
                School vs College
              </h3>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Institution type breakdown
              </p>
            </div>
            <School className="h-4 w-4 text-muted-foreground" />
          </div>

          <div className="mt-5 flex h-3 w-full overflow-hidden rounded-full bg-muted">
            <div
              style={{ width: `${schoolsPct}%` }}
              className="h-full bg-zinc-900"
              title={`Schools: ${schoolsCount}`}
            />
            <div
              style={{ width: `${collegesPct}%` }}
              className="h-full bg-zinc-400"
              title={`Colleges: ${collegesCount}`}
            />
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3">
            <div className="rounded-lg border border-border bg-muted/20 p-3">
              <p className="text-xs text-muted-foreground">Schools</p>
              <p className="mt-1 text-xl font-semibold tabular-nums text-foreground">
                {schoolsCount}
              </p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">
                {schoolsPct}% of institutions
              </p>
            </div>
            <div className="rounded-lg border border-border bg-muted/20 p-3">
              <p className="text-xs text-muted-foreground">Colleges</p>
              <p className="mt-1 text-xl font-semibold tabular-nums text-foreground">
                {collegesCount}
              </p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">
                {collegesPct}% of institutions
              </p>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="rounded-xl border border-border bg-card p-5 shadow-2xs">
          <h3 className="text-sm font-semibold text-foreground">
            Quick Actions
          </h3>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Common platform administration workflows
          </p>

          <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            {QUICK_ACTIONS.map(({ label, description, href, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className="group flex items-start gap-2.5 rounded-lg border border-border p-2.5 transition-colors hover:bg-accent"
              >
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-muted text-foreground">
                  <Icon className="h-3.5 w-3.5" />
                </span>
                <span className="min-w-0">
                  <span className="block text-xs font-semibold text-foreground">
                    {label}
                  </span>
                  <span className="block truncate text-[11px] text-muted-foreground">
                    {description}
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Row 3: Recent Registrations + Recent Platform Activity */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Recent Institution Registrations */}
        <div className="rounded-xl border border-border bg-card p-5 shadow-2xs">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-foreground">
                Recent Institution Registrations
              </h3>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Latest Schools and Colleges onboarded
              </p>
            </div>
            <Link
              href="/admin/institutions"
              className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
            >
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-border text-muted-foreground">
                  <th className="pb-2.5 pr-3 font-medium">Institution</th>
                  <th className="pb-2.5 pr-3 font-medium">Type</th>
                  <th className="pb-2.5 pr-3 font-medium">Plan</th>
                  <th className="pb-2.5 text-right font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {institutions.slice(0, 5).map((inst) => (
                  <tr key={inst.id}>
                    <td className="py-3 pr-3">
                      <Link
                        href={`/admin/institutions/${inst.id}`}
                        className="font-medium text-foreground hover:underline"
                      >
                        {inst.name}
                      </Link>
                      <div className="text-[11px] text-muted-foreground">
                        {inst.city}, {inst.country}
                      </div>
                    </td>
                    <td className="py-3 pr-3 text-muted-foreground">
                      {inst.type}
                    </td>
                    <td className="py-3 pr-3 font-medium text-foreground">
                      {inst.planName}
                    </td>
                    <td className="py-3 text-right">
                      <AdminBadge variant={STATUS_BADGE[inst.status]}>
                        {inst.status}
                      </AdminBadge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Platform Activity */}
        <div className="rounded-xl border border-border bg-card p-5 shadow-2xs">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-foreground">
                Recent Platform Activity
              </h3>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Latest administrative and billing events
              </p>
            </div>
            <Link
              href="/admin/activity-logs"
              className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
            >
              View logs <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <ul className="mt-4 divide-y divide-border">
            {INITIAL_ACTIVITY_LOGS.slice(0, 5).map((log) => (
              <li
                key={log.id}
                className="flex items-start gap-3 py-3 first:pt-0 last:pb-0"
              >
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-border bg-muted/40 text-muted-foreground">
                  <Activity className="h-3.5 w-3.5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="text-xs font-medium text-foreground">
                      {log.action}
                    </p>
                    <time className="text-[11px] text-muted-foreground">
                      {log.timestamp}
                    </time>
                  </div>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">
                    {log.actor} · {log.target}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <p className="text-xs text-muted-foreground">
        Preview uses centralized mock data. No backend persistence is connected yet.
      </p>
    </div>
  );
}
