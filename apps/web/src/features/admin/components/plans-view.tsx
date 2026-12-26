'use client';

import {
  ChevronLeft,
  ChevronRight,
  Copy,
  Eye,
  Layers3,
  MoreHorizontal,
  Pencil,
  Plus,
  Power,
  RotateCcw,
  Search,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AdminBadge, type BadgeVariant } from '@/components/admin/ui/badge';
import { AdminPageHeader } from '@/components/admin/ui/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { LoadingState } from '@/components/shared/loading-state';
import { Button } from '@/components/ui/button';
import { useAdminStore } from '@/features/admin/context/admin-store-context';
import {
  PLAN_FEATURE_CATALOG,
  type Plan,
  type PlanEligibility,
  type PlanLimitValue,
  type PlanStatus,
} from '@/features/admin/data/admin-mock-data';
import {
  DuplicatePlanDialog,
  TogglePlanStatusDialog,
} from './plan-action-dialogs';

type SortOption =
  | 'newest'
  | 'oldest'
  | 'name-asc'
  | 'name-desc'
  | 'price-asc'
  | 'price-desc';

const STATUS_VARIANTS: Record<PlanStatus, BadgeVariant> = {
  Active: 'success',
  Inactive: 'neutral',
};

function formatLimit(limit: PlanLimitValue): string {
  return limit.unlimited ? 'Unlimited' : (limit.max ?? 0).toLocaleString();
}

function countEnabledFeatures(plan: Plan): number {
  return PLAN_FEATURE_CATALOG.filter((item) => plan.features[item.key]).length;
}

export function PlansView() {
  const router = useRouter();
  const { plans, platformCurrency, getAssignedInstitutionsForPlan } =
    useAdminStore();

  const [isLoading, setIsLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | PlanStatus>('ALL');
  const [eligibilityFilter, setEligibilityFilter] = useState<
    'ALL' | PlanEligibility
  >('ALL');
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [pageSize, setPageSize] = useState(5);
  const [currentPage, setCurrentPage] = useState(1);

  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [toggleTarget, setToggleTarget] = useState<Plan | null>(null);
  const [duplicateTarget, setDuplicateTarget] = useState<Plan | null>(null);
  const menuContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(e.target as Node)
      ) {
        setOpenMenuId(null);
      }
    }
    function handleEscape(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpenMenuId(null);
    }
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = plans.filter((plan) => {
      const matchesSearch =
        q === '' ||
        plan.name.toLowerCase().includes(q) ||
        plan.description.toLowerCase().includes(q);
      const matchesStatus =
        statusFilter === 'ALL' || plan.status === statusFilter;
      const matchesEligibility =
        eligibilityFilter === 'ALL' || plan.eligibility === eligibilityFilter;
      return matchesSearch && matchesStatus && matchesEligibility;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'name-asc') return a.name.localeCompare(b.name);
      if (sortBy === 'name-desc') return b.name.localeCompare(a.name);
      if (sortBy === 'price-asc')
        return a.pricing.monthlyPrice - b.pricing.monthlyPrice;
      if (sortBy === 'price-desc')
        return b.pricing.monthlyPrice - a.pricing.monthlyPrice;
      if (sortBy === 'oldest') return a.createdAt.localeCompare(b.createdAt);
      return b.createdAt.localeCompare(a.createdAt);
    });
  }, [plans, search, statusFilter, eligibilityFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginated = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, safePage, pageSize]);

  const hasFilters =
    search.trim() !== '' ||
    statusFilter !== 'ALL' ||
    eligibilityFilter !== 'ALL' ||
    sortBy !== 'newest';

  function clearFilters() {
    setSearch('');
    setStatusFilter('ALL');
    setEligibilityFilter('ALL');
    setSortBy('newest');
    setCurrentPage(1);
  }

  function simulateRefresh() {
    setIsLoading(true);
    setTimeout(() => setIsLoading(false), 300);
  }

  const startItem = filtered.length === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endItem = Math.min(safePage * pageSize, filtered.length);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Plans"
        description="Configure subscription tiers, capacity limits, and feature entitlements for Schools and Colleges."
        actions={
          <>
            <AdminBadge variant="neutral">
              Currency: {platformCurrency} (mock setting)
            </AdminBadge>
            <Button variant="outline" size="sm" onClick={simulateRefresh}>
              <RotateCcw className="h-3.5 w-3.5" />
              Refresh
            </Button>
            <Link href="/admin/plans/new">
              <Button>
                <Plus className="h-4 w-4" />
                Create Plan
              </Button>
            </Link>
          </>
        }
      />

      {/* Toolbar */}
      <div className="space-y-3 rounded-xl border border-border bg-card p-4 shadow-2xs">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search plans by name..."
              aria-label="Search plans"
              className="h-9 w-full rounded-md border border-border bg-background pl-9 pr-3 text-sm outline-none focus:border-ring"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as 'ALL' | PlanStatus);
                setCurrentPage(1);
              }}
              aria-label="Filter by status"
              className="h-9 rounded-md border border-border bg-background px-2.5 text-xs outline-none focus:border-ring"
            >
              <option value="ALL">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>

            <select
              value={eligibilityFilter}
              onChange={(e) => {
                setEligibilityFilter(
                  e.target.value as 'ALL' | PlanEligibility,
                );
                setCurrentPage(1);
              }}
              aria-label="Filter by eligibility"
              className="h-9 rounded-md border border-border bg-background px-2.5 text-xs outline-none focus:border-ring"
            >
              <option value="ALL">All Institution Types</option>
              <option value="School">School</option>
              <option value="College">College</option>
              <option value="Both">Both</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value as SortOption);
                setCurrentPage(1);
              }}
              aria-label="Sort plans"
              className="h-9 rounded-md border border-border bg-background px-2.5 text-xs outline-none focus:border-ring"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="name-asc">Name (A–Z)</option>
              <option value="name-desc">Name (Z–A)</option>
              <option value="price-asc">Price (Low–High)</option>
              <option value="price-desc">Price (High–Low)</option>
            </select>

            <Button
              variant="outline"
              size="sm"
              disabled={!hasFilters}
              onClick={clearFilters}
              className="h-9"
            >
              Clear filters
            </Button>
          </div>
        </div>

        <p className="text-xs text-muted-foreground">
          Total results:{' '}
          <strong className="font-semibold text-foreground">
            {filtered.length}
          </strong>{' '}
          of {plans.length} plans
        </p>
      </div>

      {/* Table / States */}
      {isLoading ? (
        <LoadingState message="Loading plans..." />
      ) : plans.length === 0 ? (
        <EmptyState
          icon={Layers3}
          title="No plans configured yet"
          description="Create your first subscription plan for Schools and Colleges."
          action={
            <Link href="/admin/plans/new">
              <Button size="sm">
                <Plus className="h-4 w-4" />
                Create Plan
              </Button>
            </Link>
          }
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Layers3}
          title="No plans match your filters"
          description="Try clearing your search or changing the status/eligibility filters."
          action={
            <Button variant="outline" size="sm" onClick={clearFilters}>
              Clear filters
            </Button>
          }
        />
      ) : (
        <div
          ref={menuContainerRef}
          className="rounded-xl border border-border bg-card shadow-2xs"
        >
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/30 text-xs font-medium text-muted-foreground">
                  <th className="px-3 py-3">Plan</th>
                  <th className="px-3 py-3">Eligibility</th>
                  <th className="px-3 py-3">Pricing</th>
                  <th className="px-3 py-3">Limits (Stu / Tch / Staff)</th>
                  <th className="px-3 py-3">Features</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="px-3 py-3">Created</th>
                  <th className="sticky right-0 bg-muted/95 px-3 py-3 text-right backdrop-blur-xs">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {paginated.map((plan, idx) => {
                  const assignedCount = getAssignedInstitutionsForPlan(plan).length;
                  const enabledFeatures = countEnabledFeatures(plan);
                  const openUpward =
                    paginated.length > 2 && idx >= paginated.length - 2;

                  return (
                    <tr
                      key={plan.id}
                      className="transition-colors hover:bg-muted/20"
                    >
                      <td className="px-3 py-3">
                        <Link
                          href={`/admin/plans/${plan.id}`}
                          className="font-medium text-foreground hover:underline"
                        >
                          {plan.name}
                        </Link>
                        <p className="mt-0.5 max-w-[190px] truncate text-xs text-muted-foreground xl:max-w-[240px]">
                          {plan.description}
                        </p>
                        <p className="mt-0.5 text-[11px] text-muted-foreground">
                          {assignedCount} assigned institution
                          {assignedCount === 1 ? '' : 's'}
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 text-xs text-foreground">
                        {plan.eligibility}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 text-xs">
                        <div className="font-semibold tabular-nums text-foreground">
                          ${plan.pricing.monthlyPrice.toLocaleString()} / mo
                        </div>
                        <div className="text-muted-foreground tabular-nums">
                          ${plan.pricing.yearlyPrice.toLocaleString()} / yr
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 text-xs tabular-nums text-foreground">
                        {formatLimit(plan.limits.students)} /{' '}
                        {formatLimit(plan.limits.teachers)} /{' '}
                        {formatLimit(plan.limits.staff)}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 text-xs text-muted-foreground">
                        {enabledFeatures} / {PLAN_FEATURE_CATALOG.length}{' '}
                        enabled
                      </td>
                      <td className="whitespace-nowrap px-3 py-3">
                        <AdminBadge variant={STATUS_VARIANTS[plan.status]}>
                          {plan.status}
                        </AdminBadge>
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 text-xs text-muted-foreground">
                        {plan.createdAt}
                      </td>
                      <td
                        className={`sticky right-0 whitespace-nowrap bg-card px-3 py-3 text-right shadow-[-4px_0_8px_-4px_rgba(0,0,0,0.06)] ${
                          openMenuId === plan.id ? 'z-30' : 'z-10'
                        }`}
                      >
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Actions for ${plan.name}`}
                          aria-expanded={openMenuId === plan.id}
                          onClick={() =>
                            setOpenMenuId((prev) =>
                              prev === plan.id ? null : plan.id,
                            )
                          }
                          className="h-8 w-8"
                        >
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>

                        {openMenuId === plan.id ? (
                          <div
                            className={`absolute right-4 z-20 w-48 rounded-xl border border-border bg-card p-1.5 text-left shadow-lg ${
                              openUpward ? 'bottom-12' : 'top-12'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => {
                                setOpenMenuId(null);
                                router.push(`/admin/plans/${plan.id}`);
                              }}
                              className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-xs font-medium text-foreground hover:bg-accent"
                            >
                              <Eye className="h-3.5 w-3.5 text-muted-foreground" />
                              View Details
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setOpenMenuId(null);
                                router.push(`/admin/plans/${plan.id}?edit=1`);
                              }}
                              className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-xs font-medium text-foreground hover:bg-accent"
                            >
                              <Pencil className="h-3.5 w-3.5 text-muted-foreground" />
                              Edit Plan
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setOpenMenuId(null);
                                setDuplicateTarget(plan);
                              }}
                              className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-xs font-medium text-foreground hover:bg-accent"
                            >
                              <Copy className="h-3.5 w-3.5 text-muted-foreground" />
                              Duplicate Plan
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setOpenMenuId(null);
                                setToggleTarget(plan);
                              }}
                              className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-xs font-medium text-foreground hover:bg-accent"
                            >
                              <Power className="h-3.5 w-3.5 text-muted-foreground" />
                              {plan.status === 'Active'
                                ? 'Deactivate'
                                : 'Activate'}
                            </button>
                          </div>
                        ) : null}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex flex-col items-center justify-between gap-3 border-t border-border px-4 py-3 text-xs text-muted-foreground sm:flex-row">
            <div className="flex items-center gap-3">
              <p>
                Showing{' '}
                <span className="font-medium text-foreground">{startItem}</span>
                –<span className="font-medium text-foreground">{endItem}</span>{' '}
                of{' '}
                <span className="font-medium text-foreground">
                  {filtered.length}
                </span>
              </p>
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setCurrentPage(1);
                }}
                aria-label="Rows per page"
                className="h-8 rounded-md border border-border bg-background px-2 text-xs text-foreground outline-none focus:border-ring"
              >
                <option value={5}>5 / page</option>
                <option value={10}>10 / page</option>
                <option value={20}>20 / page</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage(safePage - 1)}
                className="h-8 px-2.5"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Previous
              </Button>
              <span className="px-1 font-medium text-foreground">
                Page {safePage} of {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={safePage >= totalPages}
                onClick={() => setCurrentPage(safePage + 1)}
                className="h-8 px-2.5"
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        </div>
      )}

      <TogglePlanStatusDialog
        plan={toggleTarget}
        onClose={() => setToggleTarget(null)}
      />
      {duplicateTarget ? (
        <DuplicatePlanDialog
          plan={duplicateTarget}
          onClose={() => setDuplicateTarget(null)}
        />
      ) : null}
    </div>
  );
}
