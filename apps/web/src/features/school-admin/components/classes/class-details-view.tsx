'use client';

import {
  ArrowLeft,
  CalendarClock,
  GraduationCap,
  Layers,
  Pencil,
  Plus,
  Power,
  Trash2,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { AdminBadge } from '@/components/admin/ui/badge';
import { EmptyState } from '@/components/shared/empty-state';
import { ErrorState } from '@/components/shared/error-state';
import { Button } from '@/components/ui/button';
import { useSchoolAdminStore } from '@/features/school-admin/context/school-admin-store';
import {
  LECTURE_DAYS,
  type SchoolLecture,
  type SchoolSection,
} from '@/features/school-admin/data/school-admin-mock-data';
import { cn } from '@/lib/utils';
import {
  ClassFormModal,
  DeleteSectionDialog,
  SectionFormModal,
} from './class-modals';
import { DeleteLectureDialog, LectureFormModal } from './lecture-modals';

type DetailsTab =
  | 'overview'
  | 'sections'
  | 'students'
  | 'subjects'
  | 'teachers'
  | 'timetable';

export function ClassDetailsView({ id }: { id: string }) {
  const pathname = usePathname();
  const prefix = pathname.startsWith('/school-admin') ? '/school-admin' : '';
  const {
    getClassById,
    sections,
    students,
    subjectItems,
    lectures,
    staff,
    toggleClassStatus,
    toggleSubjectClassAssignment,
  } = useSchoolAdminStore();

  const schoolClass = getClassById(id);

  const [tab, setTab] = useState<DetailsTab>('overview');
  const [sectionFilter, setSectionFilter] = useState('ALL');
  const [editClassOpen, setEditClassOpen] = useState(false);

  const [sectionFormOpen, setSectionFormOpen] = useState(false);
  const [editingSection, setEditingSection] = useState<
    SchoolSection | undefined
  >();
  const [deletingSection, setDeletingSection] = useState<SchoolSection | null>(
    null,
  );

  const [lectureFormOpen, setLectureFormOpen] = useState(false);
  const [editingLecture, setEditingLecture] = useState<
    SchoolLecture | undefined
  >();
  const [deletingLecture, setDeletingLecture] = useState<SchoolLecture | null>(
    null,
  );

  const staffMap = useMemo(
    () => new Map(staff.map((s) => [s.id, s])),
    [staff],
  );
  const subjectMap = useMemo(
    () => new Map(subjectItems.map((s) => [s.id, s])),
    [subjectItems],
  );

  if (!schoolClass) {
    return (
      <div className="space-y-4">
        <Link href={`${prefix}/classes`}>
          <Button variant="outline" size="sm">
            <ArrowLeft className="h-4 w-4" />
            Back to Classes
          </Button>
        </Link>
        <ErrorState
          title="Class not found"
          description="This class does not exist in the current school session."
        />
      </div>
    );
  }

  const classSections = sections.filter((s) => s.classId === schoolClass.id);
  const sectionMap = new Map(classSections.map((s) => [s.id, s]));
  const classStudents = students.filter(
    (st) => st.className.toLowerCase() === schoolClass.name.toLowerCase(),
  );
  const filteredStudents =
    sectionFilter === 'ALL'
      ? classStudents
      : classStudents.filter((st) => st.section === sectionFilter);

  const assignedSubjects = subjectItems.filter((sub) =>
    sub.assignedClassIds.includes(schoolClass.id),
  );
  const classLectures = lectures
    .filter((l) => l.classId === schoolClass.id)
    .filter((l) => sectionFilter === 'ALL' || l.sectionId === sectionFilter)
    .sort((a, b) => {
      const d = LECTURE_DAYS.indexOf(a.day) - LECTURE_DAYS.indexOf(b.day);
      return d !== 0 ? d : a.startTime.localeCompare(b.startTime);
    });

  const teacherIds = new Set<string>([
    schoolClass.classTeacherId,
    ...classSections.map((s) => s.classTeacherId),
    ...assignedSubjects.map((sub) => sub.teacherId),
    ...classLectures.map((l) => l.teacherId),
  ]);
  const classTeachers = Array.from(teacherIds)
    .map((tid) => staffMap.get(tid))
    .filter((t): t is NonNullable<typeof t> => Boolean(t));

  const tabs: { key: DetailsTab; label: string }[] = [
    { key: 'overview', label: 'Overview' },
    { key: 'sections', label: `Sections (${classSections.length})` },
    { key: 'students', label: `Students (${classStudents.length})` },
    { key: 'subjects', label: `Subjects (${assignedSubjects.length})` },
    { key: 'teachers', label: `Teachers (${classTeachers.length})` },
    { key: 'timetable', label: `Timetable (${classLectures.length})` },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
              {schoolClass.name}
            </h2>
            <AdminBadge
              variant={schoolClass.status === 'Active' ? 'success' : 'neutral'}
            >
              {schoolClass.status}
            </AdminBadge>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            <span className="font-mono">{schoolClass.code}</span> · Class
            Teacher:{' '}
            {staffMap.get(schoolClass.classTeacherId)?.fullName ?? 'Unassigned'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link href={`${prefix}/classes`}>
            <Button variant="outline" size="sm">
              <ArrowLeft className="h-3.5 w-3.5" />
              Back
            </Button>
          </Link>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setEditClassOpen(true)}
          >
            <Pencil className="h-3.5 w-3.5" />
            Edit Class
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              toggleClassStatus(schoolClass.id);
              toast.success(
                `${schoolClass.name} marked ${
                  schoolClass.status === 'Active' ? 'Inactive' : 'Active'
                }.`,
              );
            }}
          >
            <Power className="h-3.5 w-3.5" />
            {schoolClass.status === 'Active' ? 'Deactivate' : 'Activate'}
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div
        role="tablist"
        aria-label="Class details tabs"
        className="flex gap-1 overflow-x-auto border-b border-border"
      >
        {tabs.map((t) => (
          <button
            key={t.key}
            role="tab"
            type="button"
            aria-selected={tab === t.key}
            onClick={() => setTab(t.key)}
            className={cn(
              'whitespace-nowrap border-b-2 px-4 py-2.5 text-xs font-medium transition-colors',
              tab === t.key
                ? 'border-primary text-foreground'
                : 'border-transparent text-muted-foreground hover:text-foreground',
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* 1. Overview */}
      {tab === 'overview' ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <article className="rounded-xl border border-border bg-card p-5 shadow-2xs">
            <p className="text-xs text-muted-foreground">Sections</p>
            <p className="mt-2 text-2xl font-semibold">
              {classSections.length}
            </p>
          </article>
          <article className="rounded-xl border border-border bg-card p-5 shadow-2xs">
            <p className="text-xs text-muted-foreground">Enrolled Students</p>
            <p className="mt-2 text-2xl font-semibold">
              {classStudents.length}
            </p>
          </article>
          <article className="rounded-xl border border-border bg-card p-5 shadow-2xs">
            <p className="text-xs text-muted-foreground">Assigned Subjects</p>
            <p className="mt-2 text-2xl font-semibold">
              {assignedSubjects.length}
            </p>
          </article>
          <article className="rounded-xl border border-border bg-card p-5 shadow-2xs">
            <p className="text-xs text-muted-foreground">Weekly Lectures</p>
            <p className="mt-2 text-2xl font-semibold">
              {classLectures.length}
            </p>
          </article>
          <div className="rounded-xl border border-border bg-card p-5 shadow-2xs sm:col-span-2 lg:col-span-4">
            <h3 className="text-sm font-semibold text-foreground">
              Description
            </h3>
            <p className="mt-1 text-xs text-muted-foreground">
              {schoolClass.description || 'No description provided.'}
            </p>
          </div>
        </div>
      ) : null}

      {/* 2. Sections */}
      {tab === 'sections' ? (
        <div className="space-y-4">
          <div className="flex justify-end">
            <Button
              size="sm"
              onClick={() => {
                setEditingSection(undefined);
                setSectionFormOpen(true);
              }}
            >
              <Plus className="h-3.5 w-3.5" />
              Add Section
            </Button>
          </div>
          {classSections.length === 0 ? (
            <EmptyState
              icon={Layers}
              title="No sections created yet"
              description="Add Section A, Section B, etc. to organize this class."
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {classSections.map((sec) => (
                <article
                  key={sec.id}
                  className="rounded-xl border border-border bg-card p-5 shadow-2xs"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-sm font-semibold text-foreground">
                        {sec.name}
                      </h3>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        Room: {sec.room} · Teacher:{' '}
                        {staffMap.get(sec.classTeacherId)?.fullName ??
                          'Unassigned'}
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Edit ${sec.name}`}
                        onClick={() => {
                          setEditingSection(sec);
                          setSectionFormOpen(true);
                        }}
                        className="h-8 w-8"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Delete ${sec.name}`}
                        onClick={() => setDeletingSection(sec)}
                        className="h-8 w-8 text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-xs">
                    <span className="text-muted-foreground">
                      Capacity / Students: {sec.studentCount}
                    </span>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setSectionFilter(sec.name);
                          setTab('students');
                        }}
                        className="font-medium text-foreground hover:underline"
                      >
                        View Students
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSectionFilter(sec.id);
                          setTab('timetable');
                        }}
                        className="font-medium text-foreground hover:underline"
                      >
                        Timetable
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      ) : null}

      {/* 3. Students */}
      {tab === 'students' ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between rounded-xl border border-border bg-card p-4 shadow-2xs">
            <span className="text-xs text-muted-foreground">
              {filteredStudents.length} student(s)
            </span>
            <select
              value={sectionFilter}
              onChange={(e) => setSectionFilter(e.target.value)}
              aria-label="Filter students by section"
              className="h-8 rounded-md border border-border bg-background px-2.5 text-xs"
            >
              <option value="ALL">All Sections</option>
              {classSections.map((s) => (
                <option key={s.id} value={s.name}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
          {filteredStudents.length === 0 ? (
            <EmptyState
              icon={GraduationCap}
              title="No students in this selection"
              description="Students enrolled in this class and section will appear here."
            />
          ) : (
            <div className="overflow-hidden rounded-xl border border-border bg-card shadow-2xs">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-border bg-muted/30 text-muted-foreground">
                    <th className="px-4 py-3">Student</th>
                    <th className="px-4 py-3">Admission #</th>
                    <th className="px-4 py-3">Section</th>
                    <th className="px-4 py-3">Roll #</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredStudents.map((st) => (
                    <tr key={st.id}>
                      <td className="px-4 py-3 font-medium text-foreground">
                        {st.fullName}
                      </td>
                      <td className="px-4 py-3 font-mono text-muted-foreground">
                        {st.admissionNo}
                      </td>
                      <td className="px-4 py-3 text-foreground">
                        {st.section}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {st.rollNo}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : null}

      {/* 4. Subjects */}
      {tab === 'subjects' ? (
        <div className="rounded-xl border border-border bg-card p-5 shadow-2xs">
          <h3 className="text-sm font-semibold text-foreground">
            Assign or Unassign Subjects for {schoolClass.name}
          </h3>
          <div className="mt-4 divide-y divide-border">
            {subjectItems.map((sub) => {
              const assigned = sub.assignedClassIds.includes(schoolClass.id);
              return (
                <div
                  key={sub.id}
                  className="flex items-center justify-between py-3 text-xs"
                >
                  <div>
                    <p className="font-medium text-foreground">
                      {sub.name} ({sub.code})
                    </p>
                    <p className="text-muted-foreground">
                      Teacher:{' '}
                      {staffMap.get(sub.teacherId)?.fullName ?? 'Unassigned'}
                    </p>
                  </div>
                  <Button
                    variant={assigned ? 'outline' : 'default'}
                    size="sm"
                    onClick={() => {
                      toggleSubjectClassAssignment(sub.id, schoolClass.id);
                      toast.success(
                        assigned
                          ? `Unassigned ${sub.name} from ${schoolClass.name}.`
                          : `Assigned ${sub.name} to ${schoolClass.name}.`,
                      );
                    }}
                  >
                    {assigned ? 'Unassign' : 'Assign'}
                  </Button>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}

      {/* 5. Teachers */}
      {tab === 'teachers' ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {classTeachers.map((t) => (
            <article
              key={t.id}
              className="rounded-xl border border-border bg-card p-4 shadow-2xs"
            >
              <p className="text-sm font-semibold text-foreground">
                {t.fullName}
              </p>
              <p className="text-xs text-muted-foreground">
                {t.role} · {t.subjectFocus}
              </p>
              <p className="mt-2 text-xs text-muted-foreground">{t.phone}</p>
            </article>
          ))}
        </div>
      ) : null}

      {/* 6. Timetable */}
      {tab === 'timetable' ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <select
              value={sectionFilter}
              onChange={(e) => setSectionFilter(e.target.value)}
              aria-label="Filter timetable by section"
              className="h-9 rounded-md border border-border bg-card px-3 text-xs"
            >
              <option value="ALL">All Sections</option>
              {classSections.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
            <Button
              size="sm"
              onClick={() => {
                setEditingLecture(undefined);
                setLectureFormOpen(true);
              }}
            >
              <Plus className="h-3.5 w-3.5" />
              Add Lecture
            </Button>
          </div>

          {classLectures.length === 0 ? (
            <EmptyState
              icon={CalendarClock}
              title="No lectures scheduled"
              description="Add a lecture to build the timetable for this class."
            />
          ) : (
            <div className="overflow-hidden rounded-xl border border-border bg-card shadow-2xs">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-border bg-muted/30 text-muted-foreground">
                    <th className="px-4 py-3">Day &amp; Time</th>
                    <th className="px-4 py-3">Section</th>
                    <th className="px-4 py-3">Subject</th>
                    <th className="px-4 py-3">Teacher</th>
                    <th className="px-4 py-3">Room</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {classLectures.map((lec) => (
                    <tr key={lec.id}>
                      <td className="px-4 py-3 font-medium text-foreground">
                        {lec.day} · {lec.startTime}–{lec.endTime}
                      </td>
                      <td className="px-4 py-3 text-foreground">
                        {sectionMap.get(lec.sectionId)?.name}
                      </td>
                      <td className="px-4 py-3 text-foreground">
                        {subjectMap.get(lec.subjectId)?.name}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {staffMap.get(lec.teacherId)?.fullName}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {lec.room}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label="Edit lecture"
                            onClick={() => {
                              setEditingLecture(lec);
                              setLectureFormOpen(true);
                            }}
                            className="h-7 w-7"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label="Delete lecture"
                            onClick={() => setDeletingLecture(lec)}
                            className="h-7 w-7 text-muted-foreground hover:text-destructive"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : null}

      {/* Modals */}
      {editClassOpen ? (
        <ClassFormModal
          initialClass={schoolClass}
          onClose={() => setEditClassOpen(false)}
        />
      ) : null}
      {sectionFormOpen ? (
        <SectionFormModal
          classId={schoolClass.id}
          initialSection={editingSection}
          onClose={() => {
            setSectionFormOpen(false);
            setEditingSection(undefined);
          }}
        />
      ) : null}
      <DeleteSectionDialog
        target={deletingSection}
        onClose={() => setDeletingSection(null)}
      />
      {lectureFormOpen ? (
        <LectureFormModal
          defaultClassId={schoolClass.id}
          initialLecture={editingLecture}
          onClose={() => {
            setLectureFormOpen(false);
            setEditingLecture(undefined);
          }}
        />
      ) : null}
      <DeleteLectureDialog
        target={deletingLecture}
        onClose={() => setDeletingLecture(null)}
      />
    </div>
  );
}
