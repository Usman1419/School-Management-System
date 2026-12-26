'use client';

import {
  Archive,
  Ban,
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  MoreHorizontal,
  Pencil,
  Plus,
  RotateCcw,
  Search,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import { AdminBadge, type BadgeVariant } from '@/components/admin/ui/badge';
import { AdminPageHeader } from '@/components/admin/ui/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { LoadingState } from '@/components/shared/loading-state';
import { Button } from '@/components/ui/button';
import { useAdminStore } from '@/features/admin/context/admin-store-context';
import {
  getEffectiveInvitationStatus,
  type Institution,
  type InstitutionStatus,
  type InstitutionType,
  type InvitationStatus,
  type PlanTierName,
  type SubscriptionStatus,
} from '@/features/admin/data/admin-mock-data';
import {
  ArchiveInstitutionDialog,
  SuspendInstitutionDialog,
} from './institution-action-dialogs';

const STATUS_VARIANTS: Record<InstitutionStatus, BadgeVariant> = {
  Active: 'success',
  Suspended: 'danger',
  Archived: 'neutral',
};

const SUB_VARIANTS: Record<SubscriptionStatus, BadgeVariant> = {
  Active: 'success',
  Trial: 'neutral',
  'Expiring Soon': 'warning',
  Expired: 'danger',
};

const INVITE_VARIANTS: Record<InvitationStatus, BadgeVariant> = {
  'Invitation Pending': 'warning',
  Accepted: 'success',
  Expired: 'danger',
  Invalidated: 'neutral',
};

type SortField = 'newest' | 'oldest' | 'name-asc' | 'name-desc' | 'status';

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export function InstitutionsView() {
  const router = useRouter();
  const { institutions, reactivateInstitution } = useAdminStore();

  const [isLoading, setIsLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'ALL' | InstitutionType>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | InstitutionStatus>(
    'ALL',
  );
  const [subStatusFilter, setSubStatusFilter] = useState<
    'ALL' | SubscriptionStatus
  >('ALL');
  const [planFilter, setPlanFilter] = useState<'ALL' | PlanTierName>('ALL');
  const [sortBy, setSortBy] = useState<SortField>('newest');
  const [pageSize, setPageSize] = useState(5);
  const [currentPage, setCurrentPage] = useState(1);

  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [suspendTarget, setSuspendTarget] = useState<Institution | null>(null);
  const [archiveTarget, setArchiveTarget] = useState<Institution | null>(null);
  const menuContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(event.target as Node)
      ) {
        setOpenMenuId(null);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpenMenuId(null);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = institutions.filter((inst) => {
      const matchesSearch =
        q === '' ||
        inst.name.toLowerCase().includes(q) ||
        inst.code.toLowerCase().includes(q) ||
        inst.email.toLowerCase().includes(q) ||
        inst.admin.fullName.toLowerCase().includes(q) ||
        inst.admin.email.toLowerCase().includes(q);
      const matchesType = typeFilter === 'ALL' || inst.type === typeFilter;
      const matchesStatus =
        statusFilter === 'ALL' || inst.status === statusFilter;
      const matchesSub =
        subStatusFilter === 'ALL' ||
        inst.subscription.status === subStatusFilter;
      const matchesPlan =
        planFilter === 'ALL' || inst.subscription.planName === planFilter;
      return (
        matchesSearch &&
        matchesType &&
        matchesStatus &&
        matchesSub &&
        matchesPlan
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'name-asc') return a.name.localeCompare(b.name);
      if (sortBy === 'name-desc') return b.name.localeCompare(a.name);
      if (sortBy === 'oldest') return a.createdAt.localeCompare(b.createdAt);
      if (sortBy === 'status') return a.status.localeCompare(b.status);
      return b.createdAt.localeCompare(a.createdAt);
    });
  }, [
    institutions,
    search,
    typeFilter,
    statusFilter,
    subStatusFilter,
    planFilter,
    sortBy,
  ]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginated = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, safePage, pageSize]);

  const hasFilters =
    search.trim() !== '' ||
    typeFilter !== 'ALL' ||
    statusFilter !== 'ALL' ||
    subStatusFilter !== 'ALL' ||
    planFilter !== 'ALL' ||
    sortBy !== 'newest';

  function clearAllFilters() {
    setSearch('');
    setTypeFilter('ALL');
    setStatusFilter('ALL');
    setSubStatusFilter('ALL');
    setPlanFilter('ALL');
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
        title="Institutions"
        description="Manage onboarded Schools and Colleges, primary admins, and subscriptions."
        actions={
          <>
            <Button variant="outline" size="sm" onClick={simulateRefresh}>
              <RotateCcw className="h-3.5 w-3.5" />
              Refresh
            </Button>
            <Link href="/admin/institutions/new">
              <Button>
                <Plus className="h-4 w-4" />
                Add Institution
              </Button>
            </Link>
          </>
        }
      />

      {/* Search & Filters Toolbar */}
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
              placeholder="Search institution, code, admin, or email..."
              aria-label="Search institutions"
              className="h-9 w-full rounded-md border border-border bg-background pl-9 pr-3 text-sm outline-none focus:border-ring"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={typeFilter}
              onChange={(e) => {
                setTypeFilter(e.target.value as 'ALL' | InstitutionType);
                setCurrentPage(1);
              }}
              aria-label="Filter by institution type"
              className="h-9 rounded-md border border-border bg-background px-2.5 text-xs outline-none focus:border-ring"
            >
              <option value="ALL">All Types</option>
              <option value="School">School</option>
              <option value="College">College</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as 'ALL' | InstitutionStatus);
                setCurrentPage(1);
              }}
              aria-label="Filter by institution status"
              className="h-9 rounded-md border border-border bg-background px-2.5 text-xs outline-none focus:border-ring"
            >
              <option value="ALL">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Suspended">Suspended</option>
              <option value="Archived">Archived</option>
            </select>

            <select
              value={subStatusFilter}
              onChange={(e) => {
                setSubStatusFilter(
                  e.target.value as 'ALL' | SubscriptionStatus,
                );
                setCurrentPage(1);
              }}
              aria-label="Filter by subscription status"
              className="h-9 rounded-md border border-border bg-background px-2.5 text-xs outline-none focus:border-ring"
            >
              <option value="ALL">All Billing</option>
              <option value="Active">Active</option>
              <option value="Trial">Trial</option>
              <option value="Expiring Soon">Expiring Soon</option>
              <option value="Expired">Expired</option>
            </select>

            <select
              value={planFilter}
              onChange={(e) => {
                setPlanFilter(e.target.value as 'ALL' | PlanTierName);
                setCurrentPage(1);
              }}
              aria-label="Filter by plan"
              className="h-9 rounded-md border border-border bg-background px-2.5 text-xs outline-none focus:border-ring"
            >
              <option value="ALL">All Plans</option>
              <option value="Starter">Starter</option>
              <option value="Growth">Growth</option>
              <option value="Enterprise">Enterprise</option>
              <option value="Custom">Custom</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value as SortField);
                setCurrentPage(1);
              }}
              aria-label="Sort institutions"
              className="h-9 rounded-md border border-border bg-background px-2.5 text-xs outline-none focus:border-ring"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="name-asc">Name (A–Z)</option>
              <option value="name-desc">Name (Z–A)</option>
              <option value="status">Status</option>
            </select>

            <Button
              variant="outline"
              size="sm"
              disabled={!hasFilters}
              onClick={clearAllFilters}
              className="h-9"
            >
              Clear filters
            </Button>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>
            Total results:{' '}
            <strong className="font-semibold text-foreground">
              {filtered.length}
            </strong>{' '}
            of {institutions.length} institutions
          </span>
        </div>
      </div>

      {/* States: Loading / Empty / No Search Results / Table */}
      {isLoading ? (
        <LoadingState message="Loading institutions..." />
      ) : institutions.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No institutions onboarded yet"
          description="Get started by onboarding your first School or College."
          action={
            <Link href="/admin/institutions/new">
              <Button size="sm">
                <Plus className="h-4 w-4" />
                Add Institution
              </Button>
            </Link>
          }
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No institutions match your filters"
          description="Try clearing your search query or adjusting the active filters."
          action={
            <Button variant="outline" size="sm" onClick={clearAllFilters}>
              Clear all filters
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
                  <th className="px-4 py-3">Institution</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Primary Admin</th>
                  <th className="px-4 py-3">Plan</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Subscription</th>
                  <th className="px-4 py-3">Created</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {paginated.map((inst, idx) => {
                  const inviteStatus = getEffectiveInvitationStatus(
                    inst.admin.invitation,
                  );
                  const openUpward =
                    paginated.length > 2 && idx >= paginated.length - 2;
                  return (
                  <tr
                    key={inst.id}
                    className="transition-colors hover:bg-muted/20"
                  >
                    <td className="px-4 py-3.5">
                      <Link
                        href={`/admin/institutions/${inst.id}`}
                        className="flex items-center gap-3 group"
                      >
                        {inst.logoUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={inst.logoUrl}
                            alt={`${inst.name} logo`}
                            className="h-9 w-9 shrink-0 rounded-lg border border-border object-cover"
                          />
                        ) : (
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-secondary text-xs font-semibold text-foreground">
                            {getInitials(inst.name)}
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="truncate font-medium text-foreground group-hover:underline">
                            {inst.name}
                          </div>
                          <div className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                            {inst.code}
                          </div>
                        </div>
                      </Link>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-xs text-foreground">
                      {inst.type}
                    </td>
                    <td className="px-4 py-3.5 text-xs">
                      <div className="font-medium text-foreground">
                        {inst.admin.fullName}
                      </div>
                      <div className="text-muted-foreground">
                        {inst.admin.email}
                      </div>
                      <div className="mt-1">
                        <AdminBadge variant={INVITE_VARIANTS[inviteStatus]}>
                          {inviteStatus}
                        </AdminBadge>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-xs font-medium text-foreground">
                      {inst.subscription.planName}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <AdminBadge variant={STATUS_VARIANTS[inst.status]}>
                        {inst.status}
                      </AdminBadge>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <AdminBadge
                        variant={SUB_VARIANTS[inst.subscription.status]}
                      >
                        {inst.subscription.status}
                      </AdminBadge>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-xs text-muted-foreground">
                      {inst.createdAt}
                    </td>
                    <td className="relative whitespace-nowrap px-4 py-3.5 text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Actions for ${inst.name}`}
                        aria-expanded={openMenuId === inst.id}
                        onClick={() =>
                          setOpenMenuId((prev) =>
                            prev === inst.id ? null : inst.id,
                          )
                        }
                        className="h-8 w-8"
                      >
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>

                      {openMenuId === inst.id ? (
                        <div
                          className={`absolute right-4 z-20 w-48 rounded-xl border border-border bg-card p-1.5 text-left shadow-lg ${
                            openUpward ? 'bottom-12' : 'top-12'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuId(null);
                              router.push(`/admin/institutions/${inst.id}`);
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
                              router.push(
                                `/admin/institutions/${inst.id}?tab=info&edit=1`,
                              );
                            }}
                            className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-xs font-medium text-foreground hover:bg-accent"
                          >
                            <Pencil className="h-3.5 w-3.5 text-muted-foreground" />
                            Edit Information
                          </button>

                          {inst.status === 'Active' ? (
                            <button
                              type="button"
                              onClick={() => {
                                setOpenMenuId(null);
                                setSuspendTarget(inst);
                              }}
                              className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-xs font-medium text-amber-700 hover:bg-amber-50"
                            >
                              <Ban className="h-3.5 w-3.5" />
                              Suspend Institution
                            </button>
                          ) : inst.status === 'Suspended' ? (
                            <button
                              type="button"
                              onClick={() => {
                                setOpenMenuId(null);
                                reactivateInstitution(inst.id);
                                toast.success(`${inst.name} reactivated.`);
                              }}
                              className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-xs font-medium text-emerald-700 hover:bg-emerald-50"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Reactivate Institution
                            </button>
                          ) : null}

                          {inst.status !== 'Archived' ? (
                            <button
                              type="button"
                              onClick={() => {
                                setOpenMenuId(null);
                                setArchiveTarget(inst);
                              }}
                              className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-xs font-medium text-destructive hover:bg-rose-50"
                            >
                              <Archive className="h-3.5 w-3.5" />
                              Archive Institution
                            </button>
                          ) : null}
                        </div>
                      ) : null}
                    </td>
                  </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination & Page Size */}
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

      <SuspendInstitutionDialog
        institution={suspendTarget}
        onClose={() => setSuspendTarget(null)}
      />
      <ArchiveInstitutionDialog
        institution={archiveTarget}
        onClose={() => setArchiveTarget(null)}
      />
    </div>
  );
}
