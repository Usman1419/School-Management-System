'use client';

import {
  ClipboardList,
  Eye,
  Pencil,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { AdminBadge } from '@/components/admin/ui/badge';
import { ModalDialog } from '@/components/admin/ui/modal-dialog';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { getHomeworkStatus } from '@/features/school-admin/components/diary/diary-dashboard-section';
import { useSchoolAdminStore } from '@/features/school-admin/context/school-admin-store';
import type { HomeworkItem } from '@/features/school-admin/data/school-admin-mock-data';
import { getSchoolTodayDate } from '@/features/school-admin/utils/attendance-utils';

interface HomeworkListingTabProps {
  onEdit: (item: HomeworkItem) => void;
}

export function HomeworkListingTab({ onEdit }: HomeworkListingTabProps) {
  const pathname = usePathname();
  const baseHref = pathname.startsWith('/school-admin/diary-homework')
    ? '/school-admin/diary-homework'
    : pathname.startsWith('/school-admin/diary')
      ? '/school-admin/diary'
      : '/diary';

  const { homework, classes, sections, subjectItems, staff, deleteHomework } =
    useSchoolAdminStore();

  const [search, setSearch] = useState('');
  const [classFilter, setClassFilter] = useState('ALL');
  const [sectionFilter, setSectionFilter] = useState('ALL');
  const [subjectFilter, setSubjectFilter] = useState('ALL');
  const [teacherFilter, setTeacherFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState<
    'ALL' | 'Active' | 'Overdue' | 'Completed'
  >('ALL');
  const [deletingTarget, setDeletingTarget] = useState<HomeworkItem | null>(
    null,
  );

  const today = getSchoolTodayDate();

  const availableSections = useMemo(() => {
    if (classFilter === 'ALL') return [];
    const cls = classes.find((c) => c.name === classFilter);
    return cls ? sections.filter((s) => s.classId === cls.id) : [];
  }, [classes, sections, classFilter]);

  const teacherOptions = useMemo(() => {
    const names = new Set<string>();
    staff.forEach((s) => {
      if (s.employmentCategory === 'Teaching') {
        names.add(s.fullName);
      }
    });
    homework.forEach((h) => {
      if (h.teacherName.trim()) names.add(h.teacherName.trim());
    });
    return Array.from(names).sort((a, b) => a.localeCompare(b));
  }, [staff, homework]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return homework.filter((item) => {
      if (
        q &&
        !item.title.toLowerCase().includes(q) &&
        !item.subject.toLowerCase().includes(q) &&
        !item.teacherName.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (classFilter !== 'ALL' && item.className !== classFilter) return false;
      if (sectionFilter !== 'ALL' && item.section !== sectionFilter)
        return false;
      if (subjectFilter !== 'ALL' && item.subject !== subjectFilter)
        return false;
      if (teacherFilter !== 'ALL' && item.teacherName !== teacherFilter)
        return false;
      const st = getHomeworkStatus(item, today);
      if (statusFilter !== 'ALL' && st !== statusFilter) return false;
      return true;
    });
  }, [
    homework,
    search,
    classFilter,
    sectionFilter,
    subjectFilter,
    teacherFilter,
    statusFilter,
    today,
  ]);

  const clearFilters = () => {
    setSearch('');
    setClassFilter('ALL');
    setSectionFilter('ALL');
    setSubjectFilter('ALL');
    setTeacherFilter('ALL');
    setStatusFilter('ALL');
  };

  const handleConfirmDelete = () => {
    if (!deletingTarget) return;
    deleteHomework(deletingTarget.id);
    toast.success(`Deleted homework "${deletingTarget.title}".`);
    setDeletingTarget(null);
  };

  return (
    <div className="space-y-4">
      {/* Search & Filters */}
      <div className="space-y-3 rounded-xl border border-border bg-card p-4 shadow-2xs">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <div className="relative lg:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search homework by title, subject, or teacher..."
              aria-label="Search homework"
              className="h-9 w-full rounded-md border border-border bg-background pl-9 pr-3 text-xs outline-none focus:border-ring"
            />
          </div>

          <select
            value={classFilter}
            onChange={(e) => {
              setClassFilter(e.target.value);
              setSectionFilter('ALL');
            }}
            aria-label="Filter homework by class"
            className="h-9 rounded-md border border-border bg-background px-3 text-xs outline-none focus:border-ring"
          >
            <option value="ALL">All Classes</option>
            {classes.map((c) => (
              <option key={c.id} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={sectionFilter}
            disabled={classFilter === 'ALL'}
            onChange={(e) => setSectionFilter(e.target.value)}
            aria-label="Filter homework by section"
            className="h-9 rounded-md border border-border bg-background px-3 text-xs outline-none focus:border-ring disabled:opacity-50"
          >
            <option value="ALL">All Sections</option>
            {availableSections.map((s) => (
              <option key={s.id} value={s.name}>
                {s.name}
              </option>
            ))}
          </select>

          <select
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            aria-label="Filter homework by subject"
            className="h-9 rounded-md border border-border bg-background px-3 text-xs outline-none focus:border-ring"
          >
            <option value="ALL">All Subjects</option>
            {subjectItems.map((s) => (
              <option key={s.id} value={s.name}>
                {s.name}
              </option>
            ))}
          </select>

          <select
            value={teacherFilter}
            onChange={(e) => setTeacherFilter(e.target.value)}
            aria-label="Filter homework by teacher"
            className="h-9 rounded-md border border-border bg-background px-3 text-xs outline-none focus:border-ring"
          >
            <option value="ALL">All Teachers</option>
            {teacherOptions.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(
                  e.target.value as 'ALL' | 'Active' | 'Overdue' | 'Completed',
                )
              }
              aria-label="Filter homework by status"
              className="h-8 rounded-md border border-border bg-background px-2.5 text-xs outline-none focus:border-ring"
            >
              <option value="ALL">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Overdue">Overdue</option>
              <option value="Completed">Completed</option>
            </select>
            <span className="text-xs text-muted-foreground">
              Showing {filtered.length} assignment(s)
            </span>
          </div>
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
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No homework assignments found"
          description="Create a new homework assignment or clear your filters."
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-border bg-card shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/30 text-xs font-medium text-muted-foreground">
                  <th className="px-3 py-3">Title</th>
                  <th className="px-3 py-3">Class / Section</th>
                  <th className="px-3 py-3">Subject</th>
                  <th className="px-3 py-3">Teacher</th>
                  <th className="px-3 py-3">Assigned</th>
                  <th className="px-3 py-3">Due Date</th>
                  <th className="px-3 py-3">Progress</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="sticky right-0 bg-muted/95 px-3 py-3 text-right backdrop-blur-xs">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((item) => {
                  const status = getHomeworkStatus(item, today);
                  return (
                    <tr key={item.id} className="hover:bg-muted/20">
                      <td className="max-w-[180px] px-3 py-3 font-medium">
                        <Link
                          href={`${baseHref}/${item.id}`}
                          className="line-clamp-2 text-foreground hover:underline"
                        >
                          {item.title}
                        </Link>
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 text-xs text-muted-foreground">
                        {item.className} · {item.section}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 text-xs text-foreground">
                        {item.subject}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 text-xs text-muted-foreground">
                        {item.teacherName}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 text-xs text-muted-foreground">
                        {item.assignedDate || '—'}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 text-xs text-foreground">
                        {item.dueDate}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 text-xs font-medium text-foreground">
                        {item.submissionsCount} / {item.totalStudents}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3">
                        <AdminBadge
                          variant={
                            status === 'Completed'
                              ? 'success'
                              : status === 'Overdue'
                                ? 'danger'
                                : 'neutral'
                          }
                        >
                          {status}
                        </AdminBadge>
                      </td>
                      <td className="sticky right-0 whitespace-nowrap bg-card px-3 py-3 text-right shadow-[-4px_0_8px_-4px_rgba(0,0,0,0.06)]">
                        <div className="inline-flex items-center gap-1">
                          <Link
                            href={`${baseHref}/${item.id}`}
                            aria-label={`View ${item.title}`}
                            className="inline-flex h-8 items-center gap-1 rounded-md px-2 text-xs font-medium text-foreground hover:bg-muted"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            View
                          </Link>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label={`Edit ${item.title}`}
                            onClick={() => onEdit(item)}
                            className="h-8 w-8"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label={`Delete ${item.title}`}
                            onClick={() => setDeletingTarget(item)}
                            className="h-8 w-8 text-muted-foreground hover:text-destructive"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ModalDialog
        open={Boolean(deletingTarget)}
        onClose={() => setDeletingTarget(null)}
        title="Delete Homework Assignment"
        description={
          deletingTarget
            ? `Are you sure you want to delete "${deletingTarget.title}" and its submission records?`
            : ''
        }
      >
        <div className="flex justify-end gap-2 pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => setDeletingTarget(null)}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={handleConfirmDelete}
          >
            Delete Homework
          </Button>
        </div>
      </ModalDialog>
    </div>
  );
}
