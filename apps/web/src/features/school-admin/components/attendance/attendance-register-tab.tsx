'use client';

import { CalendarCheck, Download, Edit3, RotateCcw, Search } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { AdminBadge, type BadgeVariant } from '@/components/admin/ui/badge';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { useSchoolAdminStore } from '@/features/school-admin/context/school-admin-store';
import type {
  AttendanceRecord,
  StudentAttendanceStatus,
} from '@/features/school-admin/data/school-admin-mock-data';
import {
  downloadCsv,
  getStatusLabel,
} from '@/features/school-admin/utils/attendance-utils';

const ATT_VARIANTS: Record<StudentAttendanceStatus, BadgeVariant> = {
  Present: 'success',
  Late: 'warning',
  Absent: 'danger',
  Leave: 'neutral',
};

const PAGE_SIZE = 10;

type SortKey = 'date-desc' | 'date-asc' | 'name-asc' | 'name-desc' | 'status';

export function AttendanceRegisterTab() {
  const pathname = usePathname();
  const prefix = pathname.startsWith('/school-admin') ? '/school-admin' : '';

  const {
    attendance,
    students,
    classes,
    sections,
    updateStudentAttendanceRecord,
  } = useSchoolAdminStore();

  const [search, setSearch] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [classIdFilter, setClassIdFilter] = useState('ALL');
  const [sectionIdFilter, setSectionIdFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | StudentAttendanceStatus>('ALL');
  const [sortBy, setSortBy] = useState<SortKey>('date-desc');
  const [page, setPage] = useState(1);

  const [editingRecord, setEditingRecord] = useState<AttendanceRecord | null>(null);
  const [editStatus, setEditStatus] = useState<StudentAttendanceStatus>('Present');
  const [editRemarks, setEditRemarks] = useState('');

  const studentMap = useMemo(
    () => new Map(students.map((s) => [s.id, s])),
    [students],
  );

  const availableSections = useMemo(() => {
    if (classIdFilter === 'ALL') return [];
    return sections.filter((s) => s.classId === classIdFilter);
  }, [sections, classIdFilter]);

  const studentRecords = useMemo(
    () => attendance.filter((a) => a.personType === 'Student'),
    [attendance],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = studentRecords.filter((row) => {
      const stu = studentMap.get(row.personId);
      const admNo = (row.admissionNo ?? stu?.admissionNo ?? '').toLowerCase();
      if (
        q &&
        !row.personName.toLowerCase().includes(q) &&
        !admNo.includes(q)
      ) {
        return false;
      }
      if (fromDate && row.date < fromDate) return false;
      if (toDate && row.date > toDate) return false;
      if (classIdFilter !== 'ALL') {
        const cls = classes.find((c) => c.id === classIdFilter);
        const matchesClass =
          row.classId === classIdFilter ||
          (cls ? row.className === cls.name : false);
        if (!matchesClass) return false;
      }
      if (sectionIdFilter !== 'ALL') {
        const sec = sections.find((s) => s.id === sectionIdFilter);
        const matchesSec =
          row.sectionId === sectionIdFilter ||
          (sec ? row.section === sec.name : false);
        if (!matchesSec) return false;
      }
      if (statusFilter !== 'ALL' && row.status !== statusFilter) return false;
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'date-desc') {
        return b.date.localeCompare(a.date) || a.personName.localeCompare(b.personName);
      }
      if (sortBy === 'date-asc') {
        return a.date.localeCompare(b.date) || a.personName.localeCompare(b.personName);
      }
      if (sortBy === 'name-asc') return a.personName.localeCompare(b.personName);
      if (sortBy === 'name-desc') return b.personName.localeCompare(a.personName);
      return a.status.localeCompare(b.status) || b.date.localeCompare(a.date);
    });
  }, [
    studentRecords,
    studentMap,
    search,
    fromDate,
    toDate,
    classIdFilter,
    sectionIdFilter,
    statusFilter,
    sortBy,
    classes,
    sections,
  ]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  const clearFilters = () => {
    setSearch('');
    setFromDate('');
    setToDate('');
    setClassIdFilter('ALL');
    setSectionIdFilter('ALL');
    setStatusFilter('ALL');
    setSortBy('date-desc');
    setPage(1);
  };

  const handleExportCsv = () => {
    downloadCsv(
      'student-attendance-register.csv',
      [
        'Admission No',
        'Student Name',
        'Class',
        'Section',
        'Date',
        'Status',
        'Remarks',
        'Last Updated',
        'Updated By',
      ],
      filtered.map((row) => {
        const stu = studentMap.get(row.personId);
        return [
          row.admissionNo ?? stu?.admissionNo ?? '',
          row.personName,
          row.className,
          row.section,
          row.date,
          getStatusLabel(row.status),
          row.remarks ?? '',
          row.updatedAt ?? '',
          row.updatedBy ?? '',
        ];
      }),
    );
    toast.success(`Exported ${filtered.length} register record(s) to CSV.`);
  };

  const openEditDialog = (row: AttendanceRecord) => {
    setEditingRecord(row);
    setEditStatus(row.status);
    setEditRemarks(row.remarks ?? '');
  };

  const handleConfirmEdit = () => {
    if (!editingRecord) return;
    const res = updateStudentAttendanceRecord({
      id: editingRecord.id,
      status: editStatus,
      remarks: editRemarks,
      updatedBy: 'Principal Office',
    });
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    toast.success(
      `Updated ${editingRecord.personName} (${editingRecord.date}) to ${getStatusLabel(editStatus)}.`,
    );
    setEditingRecord(null);
  };

  return (
    <div className="space-y-4">
      {/* Filters Toolbar */}
      <div className="space-y-3 rounded-xl border border-border bg-card p-4 shadow-2xs">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <div className="relative lg:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by student name or admission no..."
              aria-label="Search register"
              className="h-9 w-full rounded-md border border-border bg-background pl-9 pr-3 text-xs outline-none focus:border-ring"
            />
          </div>

          <input
            type="date"
            value={fromDate}
            onChange={(e) => {
              setFromDate(e.target.value);
              setPage(1);
            }}
            aria-label="From date"
            title="From date"
            className="h-9 rounded-md border border-border bg-background px-3 text-xs outline-none focus:border-ring"
          />

          <input
            type="date"
            value={toDate}
            onChange={(e) => {
              setToDate(e.target.value);
              setPage(1);
            }}
            aria-label="To date"
            title="To date"
            className="h-9 rounded-md border border-border bg-background px-3 text-xs outline-none focus:border-ring"
          />

          <select
            value={classIdFilter}
            onChange={(e) => {
              setClassIdFilter(e.target.value);
              setSectionIdFilter('ALL');
              setPage(1);
            }}
            aria-label="Filter by class"
            className="h-9 rounded-md border border-border bg-background px-3 text-xs outline-none focus:border-ring"
          >
            <option value="ALL">All Classes</option>
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={sectionIdFilter}
            disabled={classIdFilter === 'ALL'}
            onChange={(e) => {
              setSectionIdFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by section"
            className="h-9 rounded-md border border-border bg-background px-3 text-xs outline-none focus:border-ring disabled:opacity-50"
          >
            <option value="ALL">All Sections</option>
            {availableSections.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as 'ALL' | StudentAttendanceStatus);
                setPage(1);
              }}
              aria-label="Filter by status"
              className="h-8 rounded-md border border-border bg-background px-2.5 text-xs outline-none focus:border-ring"
            >
              <option value="ALL">All Statuses</option>
              <option value="Present">Present</option>
              <option value="Absent">Absent</option>
              <option value="Late">Late</option>
              <option value="Leave">On Leave</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortKey)}
              aria-label="Sort register"
              className="h-8 rounded-md border border-border bg-background px-2.5 text-xs outline-none focus:border-ring"
            >
              <option value="date-desc">Sort: Date (Newest)</option>
              <option value="date-asc">Sort: Date (Oldest)</option>
              <option value="name-asc">Sort: Student (A-Z)</option>
              <option value="name-desc">Sort: Student (Z-A)</option>
              <option value="status">Sort: Status</option>
            </select>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={clearFilters}
              className="h-8 gap-1 text-xs"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Clear Filters
            </Button>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">
              {filtered.length} record(s)
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={filtered.length === 0}
              onClick={handleExportCsv}
              className="h-8 gap-1.5 text-xs"
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </Button>
          </div>
        </div>
      </div>

      {/* Register Table */}
      {paginated.length === 0 ? (
        <EmptyState
          icon={CalendarCheck}
          title="No attendance records match your filters"
          description="Try clearing filters or marking daily attendance first."
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-border bg-card shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/30 text-xs font-medium text-muted-foreground">
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Admission No</th>
                  <th className="px-4 py-3">Class &amp; Section</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Remarks</th>
                  <th className="px-4 py-3">Last Updated</th>
                  <th className="px-4 py-3 text-right">Edit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {paginated.map((row) => {
                  const stu = studentMap.get(row.personId);
                  const admNo = row.admissionNo ?? stu?.admissionNo ?? '—';
                  return (
                    <tr key={row.id} className="hover:bg-muted/20">
                      <td className="px-4 py-3 font-medium">
                        <Link
                          href={`${prefix}/students/${row.personId}`}
                          className="text-foreground hover:underline"
                        >
                          {row.personName}
                        </Link>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-muted-foreground">
                        {admNo}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-xs text-muted-foreground">
                        {row.className} · {row.section}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-xs text-foreground">
                        {row.date}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <AdminBadge variant={ATT_VARIANTS[row.status]}>
                          {getStatusLabel(row.status)}
                        </AdminBadge>
                      </td>
                      <td className="max-w-[200px] truncate px-4 py-3 text-xs text-muted-foreground">
                        {row.remarks || '—'}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-[11px] text-muted-foreground">
                        <div>{row.updatedAt || '—'}</div>
                        {row.updatedBy ? (
                          <div className="text-[10px]">{row.updatedBy}</div>
                        ) : null}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => openEditDialog(row)}
                          aria-label={`Edit attendance for ${row.personName} on ${row.date}`}
                          className="h-8 gap-1 text-xs"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          Edit
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {totalPages > 1 ? (
            <div className="flex items-center justify-between border-t border-border bg-muted/20 px-4 py-3 text-xs">
              <span className="text-muted-foreground">
                Page {currentPage} of {totalPages}
              </span>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={currentPage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="h-7 px-2.5 text-xs"
                >
                  Previous
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={currentPage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="h-7 px-2.5 text-xs"
                >
                  Next
                </Button>
              </div>
            </div>
          ) : null}
        </div>
      )}

      {/* Confirm Edit Dialog */}
      {editingRecord ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-register-record-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-lg">
            <h2
              id="edit-register-record-title"
              className="text-base font-semibold text-foreground"
            >
              Confirm Attendance Update
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              {editingRecord.personName} · {editingRecord.className} (
              {editingRecord.section}) · {editingRecord.date}
            </p>

            <div className="mt-4 space-y-3">
              <div>
                <label
                  htmlFor="edit-rec-status"
                  className="mb-1 block text-xs font-medium text-muted-foreground"
                >
                  Attendance Status
                </label>
                <select
                  id="edit-rec-status"
                  value={editStatus}
                  onChange={(e) =>
                    setEditStatus(e.target.value as StudentAttendanceStatus)
                  }
                  className="h-9 w-full rounded-md border border-border bg-background px-3 text-xs outline-none focus:border-ring"
                >
                  <option value="Present">Present</option>
                  <option value="Absent">Absent</option>
                  <option value="Late">Late</option>
                  <option value="Leave">On Leave</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="edit-rec-remarks"
                  className="mb-1 block text-xs font-medium text-muted-foreground"
                >
                  Remarks
                </label>
                <input
                  id="edit-rec-remarks"
                  type="text"
                  value={editRemarks}
                  onChange={(e) => setEditRemarks(e.target.value)}
                  placeholder="Optional reason or note..."
                  className="h-9 w-full rounded-md border border-border bg-background px-3 text-xs outline-none focus:border-ring"
                />
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setEditingRecord(null)}
              >
                Cancel
              </Button>
              <Button type="button" size="sm" onClick={handleConfirmEdit}>
                Save Update
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
