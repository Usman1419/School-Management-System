'use client';

import {
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Download,
  Eye,
  GraduationCap,
  Pencil,
  Plus,
  Power,
  RotateCcw,
  Search,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { AdminBadge } from '@/components/admin/ui/badge';
import { ModalDialog } from '@/components/admin/ui/modal-dialog';
import { AdminPageHeader } from '@/components/admin/ui/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { useSchoolAdminStore } from '@/features/school-admin/context/school-admin-store';
import type {
  SchoolStudent,
  StudentGender,
} from '@/features/school-admin/data/school-admin-mock-data';
import { StudentIdCardsModal } from './students/student-id-card-modal';

type SortField = 'name-asc' | 'name-desc' | 'newest' | 'oldest' | 'admission';

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}

export function StudentsView() {
  const pathname = usePathname();
  const prefix = pathname.startsWith('/school-admin') ? '/school-admin' : '';
  const { students, classes, sections, schoolSetup, toggleStudentStatus } =
    useSchoolAdminStore();

  const [search, setSearch] = useState('');
  const [classFilter, setClassFilter] = useState('ALL');
  const [sectionFilter, setSectionFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'Active' | 'Inactive'>(
    'ALL',
  );
  const [genderFilter, setGenderFilter] = useState<'ALL' | StudentGender>('ALL');
  const [sortBy, setSortBy] = useState<SortField>('name-asc');
  const [pageSize, setPageSize] = useState(5);
  const [currentPage, setCurrentPage] = useState(1);

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [idCardStudents, setIdCardStudents] = useState<SchoolStudent[]>([]);
  const [statusTarget, setStatusTarget] = useState<SchoolStudent | null>(null);

  const classMap = useMemo(
    () => new Map(classes.map((c) => [c.id, c.name])),
    [classes],
  );

  const sectionsForClass = useMemo(() => {
    const list =
      classFilter === 'ALL'
        ? sections
        : sections.filter((s) => s.classId === classFilter);
    const seen = new Set<string>();
    return list.filter((s) => {
      const key = `${s.classId}::${s.name.trim().toLowerCase()}`;
      if (seen.has(s.id) || seen.has(key)) return false;
      seen.add(s.id);
      seen.add(key);
      return true;
    });
  }, [sections, classFilter]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = students.filter((s) => {
      const mSearch =
        q === '' ||
        s.fullName.toLowerCase().includes(q) ||
        s.admissionNo.toLowerCase().includes(q) ||
        s.guardianName.toLowerCase().includes(q) ||
        s.fatherName.toLowerCase().includes(q);
      const mClass = classFilter === 'ALL' || s.classId === classFilter;
      const mSection = sectionFilter === 'ALL' || s.sectionId === sectionFilter;
      const mStatus = statusFilter === 'ALL' || s.status === statusFilter;
      const mGender = genderFilter === 'ALL' || s.gender === genderFilter;
      return mSearch && mClass && mSection && mStatus && mGender;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'name-desc') return b.fullName.localeCompare(a.fullName);
      if (sortBy === 'newest')
        return b.admissionDate.localeCompare(a.admissionDate);
      if (sortBy === 'oldest')
        return a.admissionDate.localeCompare(b.admissionDate);
      if (sortBy === 'admission')
        return a.admissionNo.localeCompare(b.admissionNo);
      return a.fullName.localeCompare(b.fullName);
    });
  }, [
    students,
    search,
    classFilter,
    sectionFilter,
    statusFilter,
    genderFilter,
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
    classFilter !== 'ALL' ||
    sectionFilter !== 'ALL' ||
    statusFilter !== 'ALL' ||
    genderFilter !== 'ALL' ||
    sortBy !== 'name-asc';

  function clearFilters() {
    setSearch('');
    setClassFilter('ALL');
    setSectionFilter('ALL');
    setStatusFilter('ALL');
    setGenderFilter('ALL');
    setSortBy('name-asc');
    setCurrentPage(1);
  }

  function toggleSelect(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }

  function toggleSelectAllPage() {
    const pageIds = paginated.map((s) => s.id);
    const allSelected = pageIds.every((id) => selectedIds.includes(id));
    if (allSelected) {
      setSelectedIds((prev) => prev.filter((id) => !pageIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...pageIds])));
    }
  }

  function handleExportCsv() {
    const headers = [
      'Admission No',
      'Full Name',
      'Father/Guardian',
      'Class',
      'Section',
      'Gender',
      'Contact',
      'Admission Date',
      'Status',
    ];
    const rows = filtered.map((s) => [
      s.admissionNo,
      s.fullName,
      s.guardianName,
      s.className,
      s.section,
      s.gender,
      s.primaryPhone,
      s.admissionDate,
      s.status,
    ]);
    const csv = [headers, ...rows]
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'demo-public-school-students.csv';
    link.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${filtered.length} student record(s) to CSV.`);
  }

  const bulkSelectedStudents = students.filter((s) =>
    selectedIds.includes(s.id),
  );

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="People"
        title="Students and ID Cards"
        description="Manage student admissions, profiles, status, and individual or bulk ID card printing."
        actions={
          <>
            {bulkSelectedStudents.length > 0 ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIdCardStudents(bulkSelectedStudents)}
              >
                <CreditCard className="h-3.5 w-3.5" />
                Bulk ID Cards ({bulkSelectedStudents.length})
              </Button>
            ) : null}
            <Button variant="outline" size="sm" onClick={handleExportCsv}>
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </Button>
            <Link href={`${prefix}/students/new`}>
              <Button>
                <Plus className="h-4 w-4" />
                Add Student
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
              placeholder="Search name, admission #, or guardian..."
              aria-label="Search students"
              className="h-9 w-full rounded-md border border-border bg-background pl-9 pr-3 text-sm outline-none focus:border-ring"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={classFilter}
              onChange={(e) => {
                setClassFilter(e.target.value);
                setSectionFilter('ALL');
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
              value={sectionFilter}
              onChange={(e) => {
                setSectionFilter(e.target.value);
                setCurrentPage(1);
              }}
              aria-label="Filter by section"
              className="h-9 rounded-md border border-border bg-background px-2.5 text-xs outline-none focus:border-ring"
            >
              <option value="ALL">All Sections</option>
              {sectionsForClass.map((s) => {
                const clsName = classMap.get(s.classId);
                const label =
                  classFilter === 'ALL' && clsName
                    ? `${clsName} · ${s.name}`
                    : s.name;
                return (
                  <option key={s.id} value={s.id}>
                    {label}
                  </option>
                );
              })}
            </select>

            <select
              value={genderFilter}
              onChange={(e) => {
                setGenderFilter(e.target.value as 'ALL' | StudentGender);
                setCurrentPage(1);
              }}
              aria-label="Filter by gender"
              className="h-9 rounded-md border border-border bg-background px-2.5 text-xs outline-none focus:border-ring"
            >
              <option value="ALL">All Genders</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(
                  e.target.value as 'ALL' | 'Active' | 'Inactive',
                );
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
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortField)}
              aria-label="Sort students"
              className="h-9 rounded-md border border-border bg-background px-2.5 text-xs outline-none focus:border-ring"
            >
              <option value="name-asc">Name (A–Z)</option>
              <option value="name-desc">Name (Z–A)</option>
              <option value="newest">Newest Admission</option>
              <option value="oldest">Oldest Admission</option>
              <option value="admission">Admission #</option>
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
          of {students.length} students
        </p>
      </div>

      {/* Table / Empty States */}
      {students.length === 0 ? (
        <EmptyState
          icon={GraduationCap}
          title="No students admitted yet"
          description="Admit your first student to begin managing profiles and ID cards."
          action={
            <Link href={`${prefix}/students/new`}>
              <Button size="sm">
                <Plus className="h-4 w-4" />
                Add Student
              </Button>
            </Link>
          }
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={GraduationCap}
          title="No students match your filters"
          description="Try clearing your search query or adjusting class/status filters."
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
                  <th className="w-10 px-3 py-3">
                    <input
                      type="checkbox"
                      aria-label="Select all students on page"
                      checked={
                        paginated.length > 0 &&
                        paginated.every((s) => selectedIds.includes(s.id))
                      }
                      onChange={toggleSelectAllPage}
                      className="h-4 w-4 accent-zinc-900"
                    />
                  </th>
                  <th className="px-3 py-3">Student</th>
                  <th className="px-3 py-3">Father / Guardian</th>
                  <th className="px-3 py-3">Class &amp; Section</th>
                  <th className="px-3 py-3">Gender</th>
                  <th className="px-3 py-3">Contact</th>
                  <th className="px-3 py-3">Admission Date</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="sticky right-0 bg-muted/95 px-3 py-3 text-right backdrop-blur-xs">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {paginated.map((stu) => (
                  <tr key={stu.id} className="hover:bg-muted/20">
                    <td className="px-3 py-3">
                      <input
                        type="checkbox"
                        aria-label={`Select ${stu.fullName}`}
                        checked={selectedIds.includes(stu.id)}
                        onChange={() => toggleSelect(stu.id)}
                        className="h-4 w-4 accent-zinc-900"
                      />
                    </td>
                    <td className="px-3 py-3">
                      <Link
                        href={`${prefix}/students/${stu.id}`}
                        className="flex items-center gap-2.5 group"
                      >
                        {stu.photoUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={stu.photoUrl}
                            alt={stu.fullName}
                            className="h-8 w-8 shrink-0 rounded-full border border-border object-cover"
                          />
                        ) : (
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border bg-secondary text-xs font-semibold text-foreground">
                            {getInitials(stu.fullName)}
                          </div>
                        )}
                        <div>
                          <div className="whitespace-nowrap font-medium text-foreground group-hover:underline">
                            {stu.fullName}
                          </div>
                          <div className="font-mono text-[11px] text-muted-foreground">
                            {stu.admissionNo}
                          </div>
                        </div>
                      </Link>
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-xs text-foreground">
                      {stu.guardianName}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-xs text-foreground">
                      {stu.className} · {stu.section}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-xs text-muted-foreground">
                      {stu.gender}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-xs text-muted-foreground">
                      {stu.primaryPhone}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-xs text-muted-foreground">
                      {stu.admissionDate}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3">
                      <AdminBadge
                        variant={
                          stu.status === 'Active' ? 'success' : 'neutral'
                        }
                      >
                        {stu.status}
                      </AdminBadge>
                    </td>
                    <td className="sticky right-0 whitespace-nowrap bg-card px-3 py-3 text-right shadow-[-4px_0_8px_-4px_rgba(0,0,0,0.06)]">
                      <div className="inline-flex items-center gap-1">
                        <Link
                          href={`${prefix}/students/${stu.id}`}
                          title="View profile"
                        >
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`View ${stu.fullName}`}
                            className="h-8 w-8"
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                        </Link>
                        <Link
                          href={`${prefix}/students/${stu.id}?edit=1`}
                          title="Edit student"
                        >
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`Edit ${stu.fullName}`}
                            className="h-8 w-8"
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                        </Link>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`ID Card for ${stu.fullName}`}
                          title="View ID Card"
                          onClick={() => setIdCardStudents([stu])}
                          className="h-8 w-8"
                        >
                          <CreditCard className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Toggle status for ${stu.fullName}`}
                          title={
                            stu.status === 'Active' ? 'Deactivate' : 'Activate'
                          }
                          onClick={() => setStatusTarget(stu)}
                          className="h-8 w-8"
                        >
                          <Power className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col items-center justify-between gap-3 border-t border-border px-4 py-3 text-xs text-muted-foreground sm:flex-row">
            <div className="flex items-center gap-2">
              <span>
                Showing {paginated.length} of {filtered.length} students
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

      {/* ID Card Preview / Print Modal */}
      <StudentIdCardsModal
        students={idCardStudents}
        schoolSetup={schoolSetup}
        onClose={() => setIdCardStudents([])}
      />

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
          description={
            statusTarget.status === 'Active'
              ? 'Deactivating preserves all academic, attendance, and fee history while marking the student inactive.'
              : 'Reactivating restores this student to Active status.'
          }
        >
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setStatusTarget(null)}>
              Cancel
            </Button>
            <Button
              variant={
                statusTarget.status === 'Active' ? 'destructive' : 'default'
              }
              onClick={() => {
                toggleStudentStatus(statusTarget.id);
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
        </ModalDialog>
      ) : null}
    </div>
  );
}
