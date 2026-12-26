'use client';

import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  Pencil,
  Plus,
  Power,
  RotateCcw,
  Search,
  Users,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { AdminBadge, type BadgeVariant } from '@/components/admin/ui/badge';
import { ModalDialog } from '@/components/admin/ui/modal-dialog';
import { AdminPageHeader } from '@/components/admin/ui/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { useSchoolAdminStore } from '@/features/school-admin/context/school-admin-store';
import type {
  EmploymentCategory,
  SchoolStaffMember,
  StaffStatus,
} from '@/features/school-admin/data/school-admin-mock-data';

type SortField = 'name-asc' | 'name-desc' | 'newest' | 'oldest' | 'code';

const STATUS_VARIANTS: Record<StaffStatus, BadgeVariant> = {
  Active: 'success',
  'On Leave': 'warning',
  Inactive: 'neutral',
};

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}

export function TeachersView() {
  const pathname = usePathname();
  const prefix = pathname.startsWith('/school-admin') ? '/school-admin' : '';
  const {
    staff,
    classes,
    sections,
    subjectItems,
    lectures,
    toggleStaffStatus,
  } = useSchoolAdminStore();

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<
    'ALL' | EmploymentCategory
  >('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | StaffStatus>('ALL');
  const [subjectFilter, setSubjectFilter] = useState('ALL');
  const [classFilter, setClassFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState<SortField>('name-asc');
  const [pageSize, setPageSize] = useState(5);
  const [currentPage, setCurrentPage] = useState(1);

  const [statusTarget, setStatusTarget] = useState<SchoolStaffMember | null>(
    null,
  );

  const subjectMap = useMemo(
    () => new Map(subjectItems.map((s) => [s.id, s.name])),
    [subjectItems],
  );
  const classMap = useMemo(
    () => new Map(classes.map((c) => [c.id, c.name])),
    [classes],
  );
  const sectionMap = useMemo(
    () => new Map(sections.map((s) => [s.id, s.name])),
    [sections],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = staff.filter((emp) => {
      const mSearch =
        q === '' ||
        emp.fullName.toLowerCase().includes(q) ||
        emp.employeeCode.toLowerCase().includes(q) ||
        emp.phone.toLowerCase().includes(q) ||
        emp.designation.toLowerCase().includes(q);
      const mCat =
        categoryFilter === 'ALL' || emp.employmentCategory === categoryFilter;
      const mStatus = statusFilter === 'ALL' || emp.status === statusFilter;
      const mSub =
        subjectFilter === 'ALL' ||
        emp.assignedSubjectIds.includes(subjectFilter);
      const mCls =
        classFilter === 'ALL' || emp.assignedClassIds.includes(classFilter);
      return mSearch && mCat && mStatus && mSub && mCls;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'name-desc') return b.fullName.localeCompare(a.fullName);
      if (sortBy === 'newest') return b.joiningDate.localeCompare(a.joiningDate);
      if (sortBy === 'oldest') return a.joiningDate.localeCompare(b.joiningDate);
      if (sortBy === 'code')
        return a.employeeCode.localeCompare(b.employeeCode);
      return a.fullName.localeCompare(b.fullName);
    });
  }, [
    staff,
    search,
    categoryFilter,
    statusFilter,
    subjectFilter,
    classFilter,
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
    categoryFilter !== 'ALL' ||
    statusFilter !== 'ALL' ||
    subjectFilter !== 'ALL' ||
    classFilter !== 'ALL' ||
    sortBy !== 'name-asc';

  function clearFilters() {
    setSearch('');
    setCategoryFilter('ALL');
    setStatusFilter('ALL');
    setSubjectFilter('ALL');
    setClassFilter('ALL');
    setSortBy('name-asc');
    setCurrentPage(1);
  }

  function handleExportCsv() {
    const headers = [
      'Employee ID',
      'Full Name',
      'Category',
      'Designation',
      'Employment Type',
      'Phone',
      'Joining Date',
      'Status',
    ];
    const rows = filtered.map((e) => [
      e.employeeCode,
      e.fullName,
      e.employmentCategory,
      e.designation,
      e.employmentType,
      e.phone,
      e.joiningDate,
      e.status,
    ]);
    const csv = [headers, ...rows]
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'demo-public-school-staff.csv';
    link.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${filtered.length} employee record(s).`);
  }

  const targetScheduledLectures = statusTarget
    ? lectures.filter((l) => l.teacherId === statusTarget.id).length
    : 0;

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="People"
        title="Teachers and Staff"
        description="Manage teaching faculty, non-teaching staff, subject assignments, and attendance."
        actions={
          <>
            <Button variant="outline" size="sm" onClick={handleExportCsv}>
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </Button>
            <Link href={`${prefix}/teachers/new`}>
              <Button>
                <Plus className="h-4 w-4" />
                Add Teacher / Staff
              </Button>
            </Link>
          </>
        }
      />

      {/* Search & Filters */}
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
              placeholder="Search name, ID, phone, or designation..."
              aria-label="Search teachers and staff"
              className="h-9 w-full rounded-md border border-border bg-background pl-9 pr-3 text-sm outline-none focus:border-ring"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(
                  e.target.value as 'ALL' | EmploymentCategory,
                );
                setCurrentPage(1);
              }}
              aria-label="Filter by category"
              className="h-9 rounded-md border border-border bg-background px-2.5 text-xs outline-none focus:border-ring"
            >
              <option value="ALL">All Categories</option>
              <option value="Teaching">Teaching</option>
              <option value="Non-teaching">Non-teaching Staff</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as 'ALL' | StaffStatus);
                setCurrentPage(1);
              }}
              aria-label="Filter by status"
              className="h-9 rounded-md border border-border bg-background px-2.5 text-xs outline-none focus:border-ring"
            >
              <option value="ALL">All Statuses</option>
              <option value="Active">Active</option>
              <option value="On Leave">On Leave</option>
              <option value="Inactive">Inactive</option>
            </select>

            <select
              value={subjectFilter}
              onChange={(e) => {
                setSubjectFilter(e.target.value);
                setCurrentPage(1);
              }}
              aria-label="Filter by subject"
              className="h-9 rounded-md border border-border bg-background px-2.5 text-xs outline-none focus:border-ring"
            >
              <option value="ALL">All Subjects</option>
              {subjectItems.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>

            <select
              value={classFilter}
              onChange={(e) => {
                setClassFilter(e.target.value);
                setCurrentPage(1);
              }}
              aria-label="Filter by class"
              className="h-9 rounded-md border border-border bg-background px-2.5 text-xs outline-none focus:border-ring"
            >
              <option value="ALL">All Classes</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortField)}
              aria-label="Sort staff"
              className="h-9 rounded-md border border-border bg-background px-2.5 text-xs outline-none focus:border-ring"
            >
              <option value="name-asc">Name (A–Z)</option>
              <option value="name-desc">Name (Z–A)</option>
              <option value="newest">Newest Joining</option>
              <option value="oldest">Oldest Joining</option>
              <option value="code">Employee ID</option>
            </select>

            <Button
              variant="outline"
              size="sm"
              disabled={!hasFilters}
              onClick={clearFilters}
              className="h-9"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Clear
            </Button>
          </div>
        </div>

        <p className="text-xs text-muted-foreground">
          Total results:{' '}
          <strong className="font-semibold text-foreground">
            {filtered.length}
          </strong>{' '}
          of {staff.length} employees
        </p>
      </div>

      {/* Table / Empty States */}
      {staff.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No employees registered"
          description="Add your first teacher or non-teaching staff member."
          action={
            <Link href={`${prefix}/teachers/new`}>
              <Button size="sm">
                <Plus className="h-4 w-4" />
                Add Teacher / Staff
              </Button>
            </Link>
          }
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No employees match your filters"
          description="Try clearing your search or adjusting category/status filters."
          action={
            <Button variant="outline" size="sm" onClick={clearFilters}>
              Clear all filters
            </Button>
          }
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-border bg-card shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/30 text-xs font-medium text-muted-foreground">
                  <th className="px-4 py-3">Employee</th>
                  <th className="px-4 py-3">Designation &amp; Type</th>
                  <th className="px-4 py-3">Assigned Subjects</th>
                  <th className="px-4 py-3">Classes / Sections</th>
                  <th className="px-4 py-3">Contact</th>
                  <th className="px-4 py-3">Joined</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {paginated.map((emp) => {
                  const subList = emp.assignedSubjectIds
                    .map((id) => subjectMap.get(id))
                    .filter(Boolean);
                  const clsList = emp.assignedClassIds
                    .map((id) => classMap.get(id))
                    .filter(Boolean);
                  const secList = emp.assignedSectionIds
                    .map((id) => sectionMap.get(id))
                    .filter(Boolean);

                  return (
                    <tr key={emp.id} className="hover:bg-muted/20">
                      <td className="px-4 py-3.5">
                        <Link
                          href={`${prefix}/teachers/${emp.id}`}
                          className="flex items-center gap-3 group"
                        >
                          {emp.photoUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={emp.photoUrl}
                              alt={emp.fullName}
                              className="h-9 w-9 shrink-0 rounded-full border border-border object-cover"
                            />
                          ) : (
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border bg-secondary text-xs font-semibold text-foreground">
                              {getInitials(emp.fullName)}
                            </div>
                          )}
                          <div>
                            <div className="font-medium text-foreground group-hover:underline">
                              {emp.fullName}
                            </div>
                            <div className="font-mono text-[11px] text-muted-foreground">
                              {emp.employeeCode}
                            </div>
                          </div>
                        </Link>
                      </td>
                      <td className="px-4 py-3.5 text-xs">
                        <div className="font-medium text-foreground">
                          {emp.designation}
                        </div>
                        <div className="text-muted-foreground">
                          {emp.employmentCategory} · {emp.employmentType}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-foreground">
                        {emp.employmentCategory === 'Non-teaching'
                          ? '—'
                          : subList.length > 0
                            ? subList.join(', ')
                            : 'None'}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-muted-foreground">
                        {emp.employmentCategory === 'Non-teaching'
                          ? '—'
                          : clsList.length > 0
                            ? `${clsList.join(', ')}${
                                secList.length > 0
                                  ? ` (${secList.join(', ')})`
                                  : ''
                              }`
                            : 'Unassigned'}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-xs text-muted-foreground">
                        {emp.phone}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-xs text-muted-foreground">
                        {emp.joiningDate}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5">
                        <AdminBadge variant={STATUS_VARIANTS[emp.status]}>
                          {emp.status}
                        </AdminBadge>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1">
                          <Link
                            href={`${prefix}/teachers/${emp.id}`}
                            title="View profile"
                          >
                            <Button
                              variant="ghost"
                              size="icon"
                              aria-label={`View ${emp.fullName}`}
                              className="h-8 w-8"
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                          </Link>
                          <Link
                            href={`${prefix}/teachers/${emp.id}?edit=1`}
                            title="Edit profile"
                          >
                            <Button
                              variant="ghost"
                              size="icon"
                              aria-label={`Edit ${emp.fullName}`}
                              className="h-8 w-8"
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                          </Link>
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`Toggle status for ${emp.fullName}`}
                            title={
                              emp.status === 'Active'
                                ? 'Deactivate'
                                : 'Activate'
                            }
                            onClick={() => setStatusTarget(emp)}
                            className="h-8 w-8"
                          >
                            <Power className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col items-center justify-between gap-3 border-t border-border px-4 py-3 text-xs text-muted-foreground sm:flex-row">
            <div className="flex items-center gap-2">
              <span>
                Showing {paginated.length} of {filtered.length} employees
              </span>
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setCurrentPage(1);
                }}
                aria-label="Rows per page"
                className="h-8 rounded-md border border-border bg-background px-2 text-xs text-foreground"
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
              <span>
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

      {/* Status Confirmation Dialog */}
      {statusTarget ? (
        <ModalDialog
          open
          onClose={() => setStatusTarget(null)}
          title={
            statusTarget.status === 'Active'
              ? `Deactivate ${statusTarget.fullName}`
              : `Activate ${statusTarget.fullName}`
          }
          description="Employee records and historical timetable entries are always preserved."
        >
          <div className="space-y-4">
            {statusTarget.status === 'Active' && targetScheduledLectures > 0 ? (
              <div
                role="status"
                className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900"
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  Warning: {statusTarget.fullName} currently has{' '}
                  <strong>{targetScheduledLectures}</strong> scheduled
                  lecture(s) in the timetable. Existing timetable history will
                  be preserved.
                </span>
              </div>
            ) : null}

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setStatusTarget(null)}>
                Cancel
              </Button>
              <Button
                variant={
                  statusTarget.status === 'Active' ? 'destructive' : 'default'
                }
                onClick={() => {
                  toggleStaffStatus(statusTarget.id);
                  toast.success(
                    `${statusTarget.fullName} marked ${
                      statusTarget.status === 'Active' ? 'Inactive' : 'Active'
                    }.`,
                  );
                  setStatusTarget(null);
                }}
              >
                Confirm
              </Button>
            </div>
          </div>
        </ModalDialog>
      ) : null}
    </div>
  );
}
