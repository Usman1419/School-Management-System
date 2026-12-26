'use client';

import {
  BookOpen,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  Eye,
  Pencil,
  Plus,
  Power,
  Search,
  Trash2,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { AdminBadge } from '@/components/admin/ui/badge';
import { AdminPageHeader } from '@/components/admin/ui/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { useSchoolAdminStore } from '@/features/school-admin/context/school-admin-store';
import {
  LECTURE_DAYS,
  type AcademicEntityStatus,
  type LectureDay,
  type SchoolClass,
  type SchoolLecture,
  type SchoolSubject,
} from '@/features/school-admin/data/school-admin-mock-data';
import { cn } from '@/lib/utils';
import { ClassFormModal, DeleteClassDialog } from './classes/class-modals';
import {
  DeleteLectureDialog,
  LectureFormModal,
} from './classes/lecture-modals';
import {
  DeleteSubjectDialog,
  SubjectFormModal,
} from './classes/subject-modals';

type MainTab = 'classes' | 'subjects' | 'timetable';

export function ClassesSubjectsView() {
  const pathname = usePathname();
  const prefix = pathname.startsWith('/school-admin') ? '/school-admin' : '';
  const {
    classes,
    sections,
    subjectItems,
    lectures,
    staff,
    students,
    toggleClassStatus,
  } = useSchoolAdminStore();

  const [tab, setTab] = useState<MainTab>('classes');

  // Classes state
  const [classSearch, setClassSearch] = useState('');
  const [classStatus, setClassStatus] = useState<'ALL' | AcademicEntityStatus>(
    'ALL',
  );
  const [classSort, setClassSort] = useState<'name-asc' | 'name-desc' | 'newest'>(
    'name-asc',
  );
  const [classPage, setClassPage] = useState(1);
  const [classPageSize, setClassPageSize] = useState(5);
  const [classFormOpen, setClassFormOpen] = useState(false);
  const [editingClass, setEditingClass] = useState<SchoolClass | undefined>();
  const [deletingClass, setDeletingClass] = useState<SchoolClass | null>(null);

  // Subjects state
  const [subjSearch, setSubjSearch] = useState('');
  const [subjStatus, setSubjStatus] = useState<'ALL' | AcademicEntityStatus>(
    'ALL',
  );
  const [subjClassFilter, setSubjClassFilter] = useState('ALL');
  const [subjFormOpen, setSubjFormOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<
    SchoolSubject | undefined
  >();
  const [deletingSubject, setDeletingSubject] = useState<SchoolSubject | null>(
    null,
  );

  // Timetable state
  const [ttClassFilter, setTtClassFilter] = useState('ALL');
  const [ttSectionFilter, setTtSectionFilter] = useState('ALL');
  const [ttTeacherFilter, setTtTeacherFilter] = useState('ALL');
  const [ttDayFilter, setTtDayFilter] = useState<'ALL' | LectureDay>('ALL');
  const [lectureFormOpen, setLectureFormOpen] = useState(false);
  const [editingLecture, setEditingLecture] = useState<
    SchoolLecture | undefined
  >();
  const [deletingLecture, setDeletingLecture] = useState<SchoolLecture | null>(
    null,
  );

  const staffMap = useMemo(
    () => new Map(staff.map((s) => [s.id, s.fullName])),
    [staff],
  );
  const classMap = useMemo(
    () => new Map(classes.map((c) => [c.id, c])),
    [classes],
  );
  const sectionMap = useMemo(
    () => new Map(sections.map((s) => [s.id, s])),
    [sections],
  );
  const subjectMap = useMemo(
    () => new Map(subjectItems.map((s) => [s.id, s])),
    [subjectItems],
  );

  // Filtered classes
  const filteredClasses = useMemo(() => {
    const q = classSearch.trim().toLowerCase();
    const list = classes.filter((c) => {
      const mSearch =
        q === '' ||
        c.name.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q);
      const mStatus = classStatus === 'ALL' || c.status === classStatus;
      return mSearch && mStatus;
    });
    return [...list].sort((a, b) => {
      if (classSort === 'name-desc') return b.name.localeCompare(a.name);
      if (classSort === 'newest') return b.createdAt.localeCompare(a.createdAt);
      return a.name.localeCompare(b.name);
    });
  }, [classes, classSearch, classStatus, classSort]);

  const totalClassPages = Math.max(
    1,
    Math.ceil(filteredClasses.length / classPageSize),
  );
  const safeClassPage = Math.min(classPage, totalClassPages);
  const paginatedClasses = useMemo(() => {
    const start = (safeClassPage - 1) * classPageSize;
    return filteredClasses.slice(start, start + classPageSize);
  }, [filteredClasses, safeClassPage, classPageSize]);

  // Filtered subjects
  const filteredSubjects = useMemo(() => {
    const q = subjSearch.trim().toLowerCase();
    return subjectItems.filter((sub) => {
      const mSearch =
        q === '' ||
        sub.name.toLowerCase().includes(q) ||
        sub.code.toLowerCase().includes(q);
      const mStatus = subjStatus === 'ALL' || sub.status === subjStatus;
      const mClass =
        subjClassFilter === 'ALL' ||
        sub.assignedClassIds.includes(subjClassFilter);
      return mSearch && mStatus && mClass;
    });
  }, [subjectItems, subjSearch, subjStatus, subjClassFilter]);

  // Filtered timetable lectures
  const ttSectionsForClass = useMemo(() => {
    if (ttClassFilter === 'ALL') return sections;
    return sections.filter((s) => s.classId === ttClassFilter);
  }, [sections, ttClassFilter]);

  const filteredLectures = useMemo(() => {
    return lectures
      .filter((l) => {
        if (ttClassFilter !== 'ALL' && l.classId !== ttClassFilter) return false;
        if (ttSectionFilter !== 'ALL' && l.sectionId !== ttSectionFilter)
          return false;
        if (ttTeacherFilter !== 'ALL' && l.teacherId !== ttTeacherFilter)
          return false;
        if (ttDayFilter !== 'ALL' && l.day !== ttDayFilter) return false;
        return true;
      })
      .sort((a, b) => {
        const dayDiff =
          LECTURE_DAYS.indexOf(a.day) - LECTURE_DAYS.indexOf(b.day);
        if (dayDiff !== 0) return dayDiff;
        return a.startTime.localeCompare(b.startTime);
      });
  }, [lectures, ttClassFilter, ttSectionFilter, ttTeacherFilter, ttDayFilter]);

  const teachers = staff.filter(
    (s) => s.role === 'Teacher' || s.role === 'Senior Teacher',
  );

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Studies and Fees"
        title="Classes and Subjects"
        description="Manage school classes, sections, subjects, teacher assignments, and weekly lecture timetable."
        actions={
          tab === 'classes' ? (
            <Button
              onClick={() => {
                setEditingClass(undefined);
                setClassFormOpen(true);
              }}
            >
              <Plus className="h-4 w-4" />
              Add Class
            </Button>
          ) : tab === 'subjects' ? (
            <Button
              onClick={() => {
                setEditingSubject(undefined);
                setSubjFormOpen(true);
              }}
            >
              <Plus className="h-4 w-4" />
              Add Subject
            </Button>
          ) : (
            <Button
              onClick={() => {
                setEditingLecture(undefined);
                setLectureFormOpen(true);
              }}
            >
              <Plus className="h-4 w-4" />
              Add Lecture
            </Button>
          )
        }
      />

      {/* Main Tabs */}
      <div className="inline-flex flex-wrap rounded-lg border border-border bg-card p-1">
        {(
          [
            { key: 'classes', label: `Classes (${classes.length})` },
            { key: 'subjects', label: `Subjects (${subjectItems.length})` },
            { key: 'timetable', label: `Timetable & Lectures (${lectures.length})` },
          ] as const
        ).map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key)}
            className={cn(
              'rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors',
              tab === item.key
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* TAB 1: CLASSES */}
      {tab === 'classes' ? (
        <div className="space-y-4">
          <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 shadow-2xs sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-xs">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="search"
                value={classSearch}
                onChange={(e) => {
                  setClassSearch(e.target.value);
                  setClassPage(1);
                }}
                placeholder="Search class name or code..."
                className="h-9 w-full rounded-md border border-border bg-background pl-9 pr-3 text-sm outline-none focus:border-ring"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={classStatus}
                onChange={(e) => {
                  setClassStatus(
                    e.target.value as 'ALL' | AcademicEntityStatus,
                  );
                  setClassPage(1);
                }}
                aria-label="Filter classes by status"
                className="h-9 rounded-md border border-border bg-background px-2.5 text-xs outline-none focus:border-ring"
              >
                <option value="ALL">All Statuses</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>

              <select
                value={classSort}
                onChange={(e) =>
                  setClassSort(
                    e.target.value as 'name-asc' | 'name-desc' | 'newest',
                  )
                }
                aria-label="Sort classes"
                className="h-9 rounded-md border border-border bg-background px-2.5 text-xs outline-none focus:border-ring"
              >
                <option value="name-asc">Name (A–Z)</option>
                <option value="name-desc">Name (Z–A)</option>
                <option value="newest">Newest first</option>
              </select>
            </div>
          </div>

          {paginatedClasses.length === 0 ? (
            <EmptyState
              icon={BookOpen}
              title="No classes found"
              description="Adjust your search/filters or add a new class."
            />
          ) : (
            <div className="overflow-hidden rounded-xl border border-border bg-card shadow-2xs">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/30 text-xs font-medium text-muted-foreground">
                      <th className="px-4 py-3">Class</th>
                      <th className="px-4 py-3">Class Teacher</th>
                      <th className="px-4 py-3">Sections</th>
                      <th className="px-4 py-3">Subjects</th>
                      <th className="px-4 py-3">Students</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {paginatedClasses.map((cls) => {
                      const clsSections = sections.filter(
                        (s) => s.classId === cls.id,
                      );
                      const clsSubjects = subjectItems.filter((sub) =>
                        sub.assignedClassIds.includes(cls.id),
                      );
                      const clsStudentsCount = students.filter(
                        (st) =>
                          st.className.toLowerCase() === cls.name.toLowerCase(),
                      ).length;

                      return (
                        <tr key={cls.id} className="hover:bg-muted/20">
                          <td className="px-4 py-3.5">
                            <Link
                              href={`${prefix}/classes/${cls.id}`}
                              className="font-medium text-foreground hover:underline"
                            >
                              {cls.name}
                            </Link>
                            <div className="font-mono text-xs text-muted-foreground">
                              {cls.code}
                            </div>
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 text-xs text-foreground">
                            {staffMap.get(cls.classTeacherId) ?? 'Unassigned'}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 text-xs text-muted-foreground">
                            {clsSections.length} section(s)
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 text-xs text-muted-foreground">
                            {clsSubjects.length} subject(s)
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 text-xs font-medium tabular-nums">
                            {clsStudentsCount}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5">
                            <AdminBadge
                              variant={
                                cls.status === 'Active' ? 'success' : 'neutral'
                              }
                            >
                              {cls.status}
                            </AdminBadge>
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 text-right">
                            <div className="inline-flex items-center gap-1">
                              <Link
                                href={`${prefix}/classes/${cls.id}`}
                                title="View class details"
                              >
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  aria-label={`View ${cls.name}`}
                                  className="h-8 w-8"
                                >
                                  <Eye className="h-4 w-4" />
                                </Button>
                              </Link>
                              <Button
                                variant="ghost"
                                size="icon"
                                aria-label={`Edit ${cls.name}`}
                                title="Edit class"
                                onClick={() => {
                                  setEditingClass(cls);
                                  setClassFormOpen(true);
                                }}
                                className="h-8 w-8"
                              >
                                <Pencil className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                aria-label={`Toggle status for ${cls.name}`}
                                title={
                                  cls.status === 'Active'
                                    ? 'Deactivate'
                                    : 'Activate'
                                }
                                onClick={() => {
                                  toggleClassStatus(cls.id);
                                  toast.success(
                                    `${cls.name} marked ${
                                      cls.status === 'Active'
                                        ? 'Inactive'
                                        : 'Active'
                                    }.`,
                                  );
                                }}
                                className="h-8 w-8"
                              >
                                <Power className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                aria-label={`Delete ${cls.name}`}
                                title="Delete class"
                                onClick={() => setDeletingClass(cls)}
                                className="h-8 w-8 text-muted-foreground hover:text-destructive"
                              >
                                <Trash2 className="h-4 w-4" />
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
                    Showing {paginatedClasses.length} of{' '}
                    {filteredClasses.length} classes
                  </span>
                  <select
                    value={classPageSize}
                    onChange={(e) => {
                      setClassPageSize(Number(e.target.value));
                      setClassPage(1);
                    }}
                    aria-label="Rows per page"
                    className="h-8 rounded-md border border-border bg-background px-2 text-xs text-foreground"
                  >
                    <option value={5}>5 / page</option>
                    <option value={10}>10 / page</option>
                  </select>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={safeClassPage <= 1}
                    onClick={() => setClassPage(safeClassPage - 1)}
                    className="h-8 px-2.5"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    Prev
                  </Button>
                  <span>
                    Page {safeClassPage} of {totalClassPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={safeClassPage >= totalClassPages}
                    onClick={() => setClassPage(safeClassPage + 1)}
                    className="h-8 px-2.5"
                  >
                    Next
                    <ChevronRight className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : null}

      {/* TAB 2: SUBJECTS */}
      {tab === 'subjects' ? (
        <div className="space-y-4">
          <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 shadow-2xs sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-xs">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="search"
                value={subjSearch}
                onChange={(e) => setSubjSearch(e.target.value)}
                placeholder="Search subject name or code..."
                className="h-9 w-full rounded-md border border-border bg-background pl-9 pr-3 text-sm outline-none focus:border-ring"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={subjClassFilter}
                onChange={(e) => setSubjClassFilter(e.target.value)}
                aria-label="Filter subjects by class"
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
                value={subjStatus}
                onChange={(e) =>
                  setSubjStatus(e.target.value as 'ALL' | AcademicEntityStatus)
                }
                aria-label="Filter subjects by status"
                className="h-9 rounded-md border border-border bg-background px-2.5 text-xs outline-none focus:border-ring"
              >
                <option value="ALL">All Statuses</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>

          {filteredSubjects.length === 0 ? (
            <EmptyState
              icon={BookOpen}
              title="No subjects found"
              description="Try clearing filters or add a new subject."
            />
          ) : (
            <div className="overflow-hidden rounded-xl border border-border bg-card shadow-2xs">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/30 text-xs font-medium text-muted-foreground">
                      <th className="px-4 py-3">Subject</th>
                      <th className="px-4 py-3">Assigned Classes</th>
                      <th className="px-4 py-3">Teacher</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {filteredSubjects.map((sub) => (
                      <tr key={sub.id} className="hover:bg-muted/20">
                        <td className="px-4 py-3.5">
                          <div className="font-medium text-foreground">
                            {sub.name}
                          </div>
                          <div className="font-mono text-xs text-muted-foreground">
                            {sub.code}
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-xs text-foreground">
                          {sub.assignedClassIds.length === 0
                            ? 'Unassigned'
                            : sub.assignedClassIds
                                .map((cid) => classMap.get(cid)?.name)
                                .filter(Boolean)
                                .join(', ')}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-xs text-foreground">
                          {staffMap.get(sub.teacherId) ?? 'Unassigned'}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5">
                          <AdminBadge
                            variant={
                              sub.status === 'Active' ? 'success' : 'neutral'
                            }
                          >
                            {sub.status}
                          </AdminBadge>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-right">
                          <div className="inline-flex items-center gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              aria-label={`Edit ${sub.name}`}
                              onClick={() => {
                                setEditingSubject(sub);
                                setSubjFormOpen(true);
                              }}
                              className="h-8 w-8"
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              aria-label={`Delete ${sub.name}`}
                              onClick={() => setDeletingSubject(sub)}
                              className="h-8 w-8 text-muted-foreground hover:text-destructive"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      ) : null}

      {/* TAB 3: TIMETABLE & LECTURES */}
      {tab === 'timetable' ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2.5 rounded-xl border border-border bg-card p-4 shadow-2xs">
            <select
              value={ttClassFilter}
              onChange={(e) => {
                setTtClassFilter(e.target.value);
                setTtSectionFilter('ALL');
              }}
              aria-label="Filter timetable by class"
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
              value={ttSectionFilter}
              onChange={(e) => setTtSectionFilter(e.target.value)}
              aria-label="Filter timetable by section"
              className="h-9 rounded-md border border-border bg-background px-2.5 text-xs outline-none focus:border-ring"
            >
              <option value="ALL">All Sections</option>
              {ttSectionsForClass.map((s) => (
                <option key={s.id} value={s.id}>
                  {classMap.get(s.classId)?.name} · {s.name}
                </option>
              ))}
            </select>

            <select
              value={ttTeacherFilter}
              onChange={(e) => setTtTeacherFilter(e.target.value)}
              aria-label="Filter timetable by teacher"
              className="h-9 rounded-md border border-border bg-background px-2.5 text-xs outline-none focus:border-ring"
            >
              <option value="ALL">All Teachers</option>
              {teachers.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.fullName}
                </option>
              ))}
            </select>

            <select
              value={ttDayFilter}
              onChange={(e) =>
                setTtDayFilter(e.target.value as 'ALL' | LectureDay)
              }
              aria-label="Filter timetable by day"
              className="h-9 rounded-md border border-border bg-background px-2.5 text-xs outline-none focus:border-ring"
            >
              <option value="ALL">All Days</option>
              {LECTURE_DAYS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          {filteredLectures.length === 0 ? (
            <EmptyState
              icon={CalendarClock}
              title="No lectures scheduled"
              description="Add a lecture or adjust your timetable filters."
            />
          ) : (
            <div className="overflow-hidden rounded-xl border border-border bg-card shadow-2xs">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/30 text-xs font-medium text-muted-foreground">
                      <th className="px-4 py-3">Day &amp; Time</th>
                      <th className="px-4 py-3">Class &amp; Section</th>
                      <th className="px-4 py-3">Subject</th>
                      <th className="px-4 py-3">Teacher</th>
                      <th className="px-4 py-3">Room</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {filteredLectures.map((lec) => (
                      <tr key={lec.id} className="hover:bg-muted/20">
                        <td className="whitespace-nowrap px-4 py-3.5 text-xs">
                          <div className="font-semibold text-foreground">
                            {lec.day}
                          </div>
                          <div className="text-muted-foreground">
                            {lec.startTime} – {lec.endTime}
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-xs text-foreground">
                          {classMap.get(lec.classId)?.name} ·{' '}
                          {sectionMap.get(lec.sectionId)?.name}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-xs font-medium text-foreground">
                          {subjectMap.get(lec.subjectId)?.name}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-xs text-foreground">
                          {staffMap.get(lec.teacherId)}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-xs text-muted-foreground">
                          {lec.room}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-right">
                          <div className="inline-flex items-center gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              aria-label="Edit lecture"
                              onClick={() => {
                                setEditingLecture(lec);
                                setLectureFormOpen(true);
                              }}
                              className="h-8 w-8"
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              aria-label="Delete lecture"
                              onClick={() => setDeletingLecture(lec)}
                              className="h-8 w-8 text-muted-foreground hover:text-destructive"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      ) : null}

      {/* Modals */}
      {classFormOpen ? (
        <ClassFormModal
          initialClass={editingClass}
          onClose={() => {
            setClassFormOpen(false);
            setEditingClass(undefined);
          }}
        />
      ) : null}
      {deletingClass ? (
        <DeleteClassDialog
          target={deletingClass}
          onClose={() => setDeletingClass(null)}
        />
      ) : null}

      {subjFormOpen ? (
        <SubjectFormModal
          initialSubject={editingSubject}
          onClose={() => {
            setSubjFormOpen(false);
            setEditingSubject(undefined);
          }}
        />
      ) : null}
      {deletingSubject ? (
        <DeleteSubjectDialog
          target={deletingSubject}
          onClose={() => setDeletingSubject(null)}
        />
      ) : null}

      {lectureFormOpen ? (
        <LectureFormModal
          initialLecture={editingLecture}
          onClose={() => {
            setLectureFormOpen(false);
            setEditingLecture(undefined);
          }}
        />
      ) : null}
      {deletingLecture ? (
        <DeleteLectureDialog
          target={deletingLecture}
          onClose={() => setDeletingLecture(null)}
        />
      ) : null}
    </div>
  );
}
