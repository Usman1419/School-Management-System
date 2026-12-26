'use client';

import {
  AlertTriangle,
  ArrowLeft,
  CalendarClock,
  FileText,
  Info,
  Pencil,
  Plus,
  Power,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { useMemo, useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { AdminBadge, type BadgeVariant } from '@/components/admin/ui/badge';
import { ModalDialog } from '@/components/admin/ui/modal-dialog';
import { EmptyState } from '@/components/shared/empty-state';
import { ErrorState } from '@/components/shared/error-state';
import { Button } from '@/components/ui/button';
import { useSchoolAdminStore } from '@/features/school-admin/context/school-admin-store';
import {
  LECTURE_DAYS,
  type SchoolStaffMember,
  type StaffAttendanceStatus,
  type StaffStatus,
} from '@/features/school-admin/data/school-admin-mock-data';
import { cn } from '@/lib/utils';
import { LectureFormModal } from '../classes/lecture-modals';

type EmployeeTab =
  | 'overview'
  | 'personal'
  | 'employment'
  | 'assignments'
  | 'timetable'
  | 'attendance'
  | 'documents';

const STATUS_VARIANTS: Record<StaffStatus, BadgeVariant> = {
  Active: 'success',
  'On Leave': 'warning',
  Inactive: 'neutral',
};

const ATT_VARIANTS: Record<StaffAttendanceStatus, BadgeVariant> = {
  Present: 'success',
  Late: 'warning',
  Leave: 'neutral',
  Absent: 'danger',
};

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}

export function TeacherProfileView({ id }: { id: string }) {
  const pathname = usePathname();
  const prefix = pathname.startsWith('/school-admin') ? '/school-admin' : '';
  const searchParams = useSearchParams();
  const initialEdit = searchParams.get('edit') === '1';

  const {
    getStaffById,
    classes,
    sections,
    subjectItems,
    lectures,
    staffAttendance,
    updateStaffMember,
    updateStaffTeachingAssignments,
    toggleStaffStatus,
    markStaffAttendance,
  } = useSchoolAdminStore();

  const employee = getStaffById(id);

  const [tab, setTab] = useState<EmployeeTab>('overview');
  const [editOpen, setEditOpen] = useState(initialEdit);
  const [statusConfirmOpen, setStatusConfirmOpen] = useState(false);
  const [lectureOpen, setLectureOpen] = useState(false);
  const [attDateFilter, setAttDateFilter] = useState('');

  const classMap = useMemo(
    () => new Map(classes.map((c) => [c.id, c.name])),
    [classes],
  );
  const sectionMap = useMemo(
    () => new Map(sections.map((s) => [s.id, s.name])),
    [sections],
  );
  const subjectMap = useMemo(
    () => new Map(subjectItems.map((s) => [s.id, s.name])),
    [subjectItems],
  );

  if (!employee) {
    return (
      <div className="space-y-4">
        <Link href={`${prefix}/teachers`}>
          <Button variant="outline" size="sm">
            <ArrowLeft className="h-4 w-4" />
            Back to Teachers &amp; Staff
          </Button>
        </Link>
        <ErrorState
          title="Employee not found"
          description="The requested employee profile does not exist in the current session."
        />
      </div>
    );
  }

  const empLectures = lectures
    .filter((l) => l.teacherId === employee.id)
    .sort((a, b) => {
      const d = LECTURE_DAYS.indexOf(a.day) - LECTURE_DAYS.indexOf(b.day);
      return d !== 0 ? d : a.startTime.localeCompare(b.startTime);
    });

  const empAttendance = staffAttendance
    .filter((a) => a.staffId === employee.id)
    .filter((a) => attDateFilter === '' || a.date === attDateFilter)
    .sort((a, b) => b.date.localeCompare(a.date));

  const attSummary = {
    Present: staffAttendance.filter(
      (a) => a.staffId === employee.id && a.status === 'Present',
    ).length,
    Late: staffAttendance.filter(
      (a) => a.staffId === employee.id && a.status === 'Late',
    ).length,
    Leave: staffAttendance.filter(
      (a) => a.staffId === employee.id && a.status === 'Leave',
    ).length,
    Absent: staffAttendance.filter(
      (a) => a.staffId === employee.id && a.status === 'Absent',
    ).length,
  };

  const sampleDocuments = [
    {
      name: 'National ID / CNIC Copy (Sample)',
      type: 'Identity Document',
      status: 'Verified (Mock)',
    },
    {
      name: `Degree Certificate — ${employee.qualifications}`,
      type: 'Academic Qualification',
      status: 'Verified (Mock)',
    },
    {
      name: 'Appointment Letter (Sample)',
      type: 'Employment Record',
      status: 'On File (Mock)',
    },
  ];

  const tabs: { key: EmployeeTab; label: string }[] = [
    { key: 'overview', label: 'Overview' },
    { key: 'personal', label: 'Personal Information' },
    { key: 'employment', label: 'Employment Information' },
    { key: 'assignments', label: 'Teaching Assignments' },
    { key: 'timetable', label: `Timetable (${empLectures.length})` },
    { key: 'attendance', label: 'Attendance' },
    { key: 'documents', label: 'Documents' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-4">
          {employee.photoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={employee.photoUrl}
              alt={employee.fullName}
              className="h-14 w-14 shrink-0 rounded-full border border-border object-cover"
            />
          ) : (
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-border bg-secondary text-base font-semibold text-foreground">
              {getInitials(employee.fullName)}
            </div>
          )}
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                {employee.fullName}
              </h2>
              <AdminBadge variant={STATUS_VARIANTS[employee.status]}>
                {employee.status}
              </AdminBadge>
              <AdminBadge variant="neutral">
                {employee.employmentCategory}
              </AdminBadge>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              <span className="font-mono">{employee.employeeCode}</span> ·{' '}
              {employee.designation} · {employee.employmentType}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link href={`${prefix}/teachers`}>
            <Button variant="outline" size="sm">
              <ArrowLeft className="h-3.5 w-3.5" />
              Back
            </Button>
          </Link>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setEditOpen(true)}
          >
            <Pencil className="h-3.5 w-3.5" />
            Edit Profile
          </Button>
          <Button
            variant={employee.status === 'Active' ? 'outline' : 'default'}
            size="sm"
            onClick={() => setStatusConfirmOpen(true)}
          >
            <Power className="h-3.5 w-3.5" />
            {employee.status === 'Active' ? 'Deactivate' : 'Activate'}
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div
        role="tablist"
        aria-label="Employee profile tabs"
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
              'whitespace-nowrap border-b-2 px-3.5 py-2.5 text-xs font-medium transition-colors',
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
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="rounded-xl border border-border bg-card p-5 shadow-2xs lg:col-span-2">
            <h3 className="text-sm font-semibold text-foreground">
              Employee Summary
            </h3>
            <dl className="mt-4 grid grid-cols-1 gap-4 text-xs sm:grid-cols-2">
              <div>
                <dt className="text-muted-foreground">Employee ID</dt>
                <dd className="mt-0.5 font-mono font-medium">
                  {employee.employeeCode}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Designation</dt>
                <dd className="mt-0.5 font-medium">{employee.designation}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Joining Date</dt>
                <dd className="mt-0.5 font-medium">{employee.joiningDate}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Qualifications</dt>
                <dd className="mt-0.5 font-medium">
                  {employee.qualifications}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Phone</dt>
                <dd className="mt-0.5 font-medium">{employee.phone}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Email</dt>
                <dd className="mt-0.5 font-medium">{employee.email}</dd>
              </div>
            </dl>
          </div>

          <div className="space-y-3 rounded-xl border border-border bg-card p-5 text-xs shadow-2xs">
            <h3 className="text-sm font-semibold text-foreground">
              Activity Snapshot (Mock)
            </h3>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Scheduled Lectures</span>
              <span className="font-semibold">{empLectures.length}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Assigned Subjects</span>
              <span className="font-semibold">
                {employee.assignedSubjectIds.length}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Present Days (Mock)</span>
              <span className="font-semibold">{attSummary.Present}</span>
            </div>
          </div>
        </div>
      ) : null}

      {/* 2. Personal Information */}
      {tab === 'personal' ? (
        <div className="rounded-xl border border-border bg-card p-6 shadow-2xs">
          <dl className="grid grid-cols-1 gap-4 text-xs sm:grid-cols-2">
            <div>
              <dt className="text-muted-foreground">Full Name</dt>
              <dd className="mt-0.5 font-medium">{employee.fullName}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Date of Birth</dt>
              <dd className="mt-0.5 font-medium">{employee.dateOfBirth}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Gender</dt>
              <dd className="mt-0.5 font-medium">{employee.gender}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Phone</dt>
              <dd className="mt-0.5 font-medium">{employee.phone}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Email</dt>
              <dd className="mt-0.5 font-medium">{employee.email}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Emergency Contact</dt>
              <dd className="mt-0.5 font-medium">
                {employee.emergencyContact}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-muted-foreground">Address</dt>
              <dd className="mt-0.5 font-medium">{employee.address}</dd>
            </div>
          </dl>
        </div>
      ) : null}

      {/* 3. Employment Information */}
      {tab === 'employment' ? (
        <div className="rounded-xl border border-border bg-card p-6 shadow-2xs">
          <dl className="grid grid-cols-1 gap-4 text-xs sm:grid-cols-2">
            <div>
              <dt className="text-muted-foreground">Employee ID</dt>
              <dd className="mt-0.5 font-mono font-medium">
                {employee.employeeCode}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Category</dt>
              <dd className="mt-0.5 font-medium">
                {employee.employmentCategory}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Designation</dt>
              <dd className="mt-0.5 font-medium">{employee.designation}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Employment Type</dt>
              <dd className="mt-0.5 font-medium">{employee.employmentType}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Joining Date</dt>
              <dd className="mt-0.5 font-medium">{employee.joiningDate}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Experience</dt>
              <dd className="mt-0.5 font-medium">
                {employee.experienceYears} year(s)
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Qualifications</dt>
              <dd className="mt-0.5 font-medium">{employee.qualifications}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">
                Basic Salary (Mock Units)
              </dt>
              <dd className="mt-0.5 font-medium">
                {employee.basicSalaryUnits !== undefined
                  ? `${employee.basicSalaryUnits.toLocaleString()} units (mock)`
                  : 'Not set'}
              </dd>
            </div>
          </dl>
        </div>
      ) : null}

      {/* 4. Teaching Assignments */}
      {tab === 'assignments' ? (
        employee.employmentCategory !== 'Teaching' ? (
          <div className="rounded-xl border border-border bg-card p-6 text-xs text-muted-foreground shadow-2xs">
            Non-teaching staff members ({employee.designation}) do not receive
            subject, class, or section teaching assignments.
          </div>
        ) : (
          <TeachingAssignmentsEditor
            employee={employee}
            classes={classes}
            sections={sections}
            subjectItems={subjectItems}
            onSave={(subIds, clsIds, secIds) => {
              const res = updateStaffTeachingAssignments(
                employee.id,
                subIds,
                clsIds,
                secIds,
              );
              if (!res.ok) {
                toast.error(res.error);
                return;
              }
              toast.success('Teaching assignments updated.');
            }}
          />
        )
      ) : null}

      {/* 5. Timetable */}
      {tab === 'timetable' ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-xs text-muted-foreground">
              Integrated with the school Classes &amp; Subjects timetable.
            </p>
            {employee.employmentCategory === 'Teaching' ? (
              <Button size="sm" onClick={() => setLectureOpen(true)}>
                <Plus className="h-3.5 w-3.5" />
                Add Lecture
              </Button>
            ) : null}
          </div>

          {empLectures.length === 0 ? (
            <EmptyState
              icon={CalendarClock}
              title="No lectures scheduled"
              description="Scheduled lectures for this employee will appear here."
            />
          ) : (
            <div className="overflow-hidden rounded-xl border border-border bg-card shadow-2xs">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-border bg-muted/30 text-muted-foreground">
                    <th className="px-4 py-3">Day &amp; Time</th>
                    <th className="px-4 py-3">Class &amp; Section</th>
                    <th className="px-4 py-3">Subject</th>
                    <th className="px-4 py-3 text-right">Room</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {empLectures.map((lec) => (
                    <tr key={lec.id}>
                      <td className="px-4 py-3 font-medium text-foreground">
                        {lec.day} · {lec.startTime}–{lec.endTime}
                      </td>
                      <td className="px-4 py-3 text-foreground">
                        {classMap.get(lec.classId)} ·{' '}
                        {sectionMap.get(lec.sectionId)}
                      </td>
                      <td className="px-4 py-3 text-foreground">
                        {subjectMap.get(lec.subjectId)}
                      </td>
                      <td className="px-4 py-3 text-right text-muted-foreground">
                        {lec.room}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : null}

      {/* 6. Attendance */}
      {tab === 'attendance' ? (
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Info className="h-3.5 w-3.5" />
            <span>
              Mock staff attendance records for preview; does not modify student
              attendance.
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-border bg-card p-4 text-xs">
              <p className="text-muted-foreground">Present</p>
              <p className="mt-1 text-xl font-semibold text-emerald-700">
                {attSummary.Present}
              </p>
            </div>
            <div className="rounded-xl border border-border bg-card p-4 text-xs">
              <p className="text-muted-foreground">Late</p>
              <p className="mt-1 text-xl font-semibold text-amber-700">
                {attSummary.Late}
              </p>
            </div>
            <div className="rounded-xl border border-border bg-card p-4 text-xs">
              <p className="text-muted-foreground">Leave</p>
              <p className="mt-1 text-xl font-semibold">{attSummary.Leave}</p>
            </div>
            <div className="rounded-xl border border-border bg-card p-4 text-xs">
              <p className="text-muted-foreground">Absent</p>
              <p className="mt-1 text-xl font-semibold text-rose-700">
                {attSummary.Absent}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-4 shadow-2xs">
            <div className="flex items-center gap-2">
              <label className="text-xs text-muted-foreground">
                Filter Date:
              </label>
              <input
                type="date"
                value={attDateFilter}
                onChange={(e) => setAttDateFilter(e.target.value)}
                className="h-8 rounded-md border border-border bg-background px-2.5 text-xs"
              />
              {attDateFilter ? (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setAttDateFilter('')}
                  className="h-8 text-xs"
                >
                  Clear
                </Button>
              ) : null}
            </div>

            <div className="flex items-center gap-2 text-xs">
              <span className="text-muted-foreground">Mark Today (2026-12-25):</span>
              {(['Present', 'Late', 'Leave', 'Absent'] as const).map((st) => (
                <Button
                  key={st}
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    markStaffAttendance(employee.id, '2026-12-25', st);
                    toast.success(`Marked ${employee.fullName} as ${st}.`);
                  }}
                  className="h-7 px-2.5 text-xs"
                >
                  {st}
                </Button>
              ))}
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-border bg-card shadow-2xs">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-border bg-muted/30 text-muted-foreground">
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {empAttendance.map((rec) => (
                  <tr key={rec.id}>
                    <td className="px-4 py-3 font-medium">{rec.date}</td>
                    <td className="px-4 py-3">
                      <AdminBadge variant={ATT_VARIANTS[rec.status]}>
                        {rec.status}
                      </AdminBadge>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {rec.notes || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {/* 7. Documents */}
      {tab === 'documents' ? (
        <div className="rounded-xl border border-border bg-card p-5 shadow-2xs">
          <ul className="divide-y divide-border text-xs">
            {sampleDocuments.map((doc) => (
              <li
                key={doc.name}
                className="flex items-center justify-between py-3"
              >
                <div className="flex items-center gap-2.5">
                  <FileText className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="font-medium text-foreground">{doc.name}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {doc.type}
                    </p>
                  </div>
                </div>
                <AdminBadge variant="neutral">{doc.status}</AdminBadge>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {/* Modals */}
      {editOpen ? (
        <EditEmployeeModal
          employee={employee}
          onSave={(input) => {
            const res = updateStaffMember(employee.id, input);
            if (!res.ok) {
              toast.error(res.error);
              return;
            }
            toast.success(`${input.fullName} updated.`);
            setEditOpen(false);
          }}
          onClose={() => setEditOpen(false)}
        />
      ) : null}

      {statusConfirmOpen ? (
        <ModalDialog
          open
          onClose={() => setStatusConfirmOpen(false)}
          title={
            employee.status === 'Active'
              ? `Deactivate ${employee.fullName}`
              : `Activate ${employee.fullName}`
          }
          description="Employee records and historical timetable entries are always preserved."
        >
          <div className="space-y-4">
            {employee.status === 'Active' && empLectures.length > 0 ? (
              <div
                role="status"
                className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900"
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  Warning: {employee.fullName} has{' '}
                  <strong>{empLectures.length}</strong> scheduled lecture(s).
                  Deactivating will not delete existing timetable history.
                </span>
              </div>
            ) : null}
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => setStatusConfirmOpen(false)}
              >
                Cancel
              </Button>
              <Button
                variant={employee.status === 'Active' ? 'destructive' : 'default'}
                onClick={() => {
                  toggleStaffStatus(employee.id);
                  toast.success(
                    `${employee.fullName} marked ${
                      employee.status === 'Active' ? 'Inactive' : 'Active'
                    }.`,
                  );
                  setStatusConfirmOpen(false);
                }}
              >
                Confirm
              </Button>
            </div>
          </div>
        </ModalDialog>
      ) : null}

      {lectureOpen ? (
        <LectureFormModal onClose={() => setLectureOpen(false)} />
      ) : null}
    </div>
  );
}

function TeachingAssignmentsEditor({
  employee,
  classes,
  sections,
  subjectItems,
  onSave,
}: {
  employee: SchoolStaffMember;
  classes: { id: string; name: string }[];
  sections: { id: string; classId: string; name: string }[];
  subjectItems: { id: string; name: string; code: string }[];
  onSave: (subIds: string[], clsIds: string[], secIds: string[]) => void;
}) {
  const [subIds, setSubIds] = useState<string[]>(employee.assignedSubjectIds);
  const [clsIds, setClsIds] = useState<string[]>(employee.assignedClassIds);
  const [secIds, setSecIds] = useState<string[]>(employee.assignedSectionIds);

  const eligibleSections = sections.filter((s) => clsIds.includes(s.classId));

  function toggle(
    id: string,
    setter: React.Dispatch<React.SetStateAction<string[]>>,
  ) {
    setter((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id],
    );
  }

  function handleClassToggle(classId: string) {
    setClsIds((prev) => {
      const exists = prev.includes(classId);
      const next = exists
        ? prev.filter((c) => c !== classId)
        : [...prev, classId];
      if (exists) {
        const dropIds = sections
          .filter((s) => s.classId === classId)
          .map((s) => s.id);
        setSecIds((sp) => sp.filter((sid) => !dropIds.includes(sid)));
      }
      return next;
    });
  }

  return (
    <div className="space-y-5 rounded-xl border border-border bg-card p-6 shadow-2xs">
      <div>
        <h3 className="text-sm font-semibold text-foreground">
          Assigned Subjects
        </h3>
        <div className="mt-2 flex flex-wrap gap-2">
          {subjectItems.map((sub) => (
            <label
              key={sub.id}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border px-2.5 py-1 text-xs hover:bg-muted/40"
            >
              <input
                type="checkbox"
                checked={subIds.includes(sub.id)}
                onChange={() => toggle(sub.id, setSubIds)}
                className="h-3.5 w-3.5 accent-zinc-900"
              />
              {sub.name} ({sub.code})
            </label>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-foreground">
          Assigned Classes
        </h3>
        <div className="mt-2 flex flex-wrap gap-2">
          {classes.map((cls) => (
            <label
              key={cls.id}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border px-2.5 py-1 text-xs hover:bg-muted/40"
            >
              <input
                type="checkbox"
                checked={clsIds.includes(cls.id)}
                onChange={() => handleClassToggle(cls.id)}
                className="h-3.5 w-3.5 accent-zinc-900"
              />
              {cls.name}
            </label>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-foreground">
          Assigned Sections
        </h3>
        {eligibleSections.length === 0 ? (
          <p className="mt-1 text-xs text-muted-foreground">
            Select at least one class to assign sections.
          </p>
        ) : (
          <div className="mt-2 flex flex-wrap gap-2">
            {eligibleSections.map((sec) => {
              const cName =
                classes.find((c) => c.id === sec.classId)?.name ?? '';
              return (
                <label
                  key={sec.id}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border px-2.5 py-1 text-xs hover:bg-muted/40"
                >
                  <input
                    type="checkbox"
                    checked={secIds.includes(sec.id)}
                    onChange={() => toggle(sec.id, setSecIds)}
                    className="h-3.5 w-3.5 accent-zinc-900"
                  />
                  {cName} · {sec.name}
                </label>
              );
            })}
          </div>
        )}
      </div>

      <div className="flex justify-end border-t border-border pt-4">
        <Button size="sm" onClick={() => onSave(subIds, clsIds, secIds)}>
          Save Assignments
        </Button>
      </div>
    </div>
  );
}

function EditEmployeeModal({
  employee,
  onSave,
  onClose,
}: {
  employee: SchoolStaffMember;
  onSave: (
    input: Omit<
      SchoolStaffMember,
      'id' | 'subjectFocus' | 'assignedClasses' | 'todayAttendance'
    >,
  ) => void;
  onClose: () => void;
}) {
  const [fullName, setFullName] = useState(employee.fullName);
  const [designation, setDesignation] = useState(employee.designation);
  const [phone, setPhone] = useState(employee.phone);
  const [email, setEmail] = useState(employee.email);
  const [address, setAddress] = useState(employee.address);
  const [qualifications, setQualifications] = useState(employee.qualifications);
  const [employmentType, setEmploymentType] = useState(employee.employmentType);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!fullName.trim() || !designation.trim() || !phone.trim()) {
      toast.error('Name, designation, and phone are required.');
      return;
    }
    onSave({
      ...employee,
      fullName,
      designation,
      phone,
      email,
      address,
      qualifications,
      employmentType,
    });
  }

  return (
    <ModalDialog
      open
      onClose={onClose}
      title={`Edit ${employee.fullName}`}
      description="Update employee personal and employment information."
    >
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium">Full Name *</label>
            <input
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="mt-1 h-9 w-full rounded-md border border-border bg-background px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium">Designation *</label>
            <input
              required
              value={designation}
              onChange={(e) => setDesignation(e.target.value)}
              className="mt-1 h-9 w-full rounded-md border border-border bg-background px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium">Phone *</label>
            <input
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="mt-1 h-9 w-full rounded-md border border-border bg-background px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium">Email *</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 h-9 w-full rounded-md border border-border bg-background px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium">Employment Type</label>
            <select
              value={employmentType}
              onChange={(e) =>
                setEmploymentType(
                  e.target.value as SchoolStaffMember['employmentType'],
                )
              }
              className="mt-1 h-9 w-full rounded-md border border-border bg-background px-3 text-sm"
            >
              <option value="Full-time">Full-time</option>
              <option value="Part-time">Part-time</option>
              <option value="Contract">Contract</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium">Qualifications</label>
            <input
              value={qualifications}
              onChange={(e) => setQualifications(e.target.value)}
              className="mt-1 h-9 w-full rounded-md border border-border bg-background px-3 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium">Address</label>
            <input
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="mt-1 h-9 w-full rounded-md border border-border bg-background px-3 text-sm"
            />
          </div>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">Save Changes</Button>
        </div>
      </form>
    </ModalDialog>
  );
}
