'use client';

import {
  ArrowLeft,
  ArrowRightLeft,
  CreditCard,
  FileText,
  Info,
  Pencil,
  Power,
  Printer,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { AdminBadge } from '@/components/admin/ui/badge';
import { ModalDialog } from '@/components/admin/ui/modal-dialog';
import { ErrorState } from '@/components/shared/error-state';
import { Button } from '@/components/ui/button';
import { useSchoolAdminStore } from '@/features/school-admin/context/school-admin-store';
import type {
  SchoolStudent,
  StudentGender,
} from '@/features/school-admin/data/school-admin-mock-data';
import {
  calculateAttendancePercentage,
  getSchoolTodayDate,
  getStatusLabel,
} from '@/features/school-admin/utils/attendance-utils';
import { cn } from '@/lib/utils';
import { StudentIdCardsModal } from './student-id-card-modal';

type ProfileTab =
  | 'overview'
  | 'personal'
  | 'parent'
  | 'academic'
  | 'attendance'
  | 'fees'
  | 'exams'
  | 'documents';

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}

export function StudentProfileView({ id }: { id: string }) {
  const pathname = usePathname();
  const prefix = pathname.startsWith('/school-admin') ? '/school-admin' : '';
  const searchParams = useSearchParams();
  const initialEdit = searchParams.get('edit') === '1';

  const {
    getStudentById,
    classes,
    sections,
    attendance,
    fees,
    examMarks,
    schoolSetup,
    updateStudent,
    changeStudentClassSection,
    toggleStudentStatus,
  } = useSchoolAdminStore();

  const student = getStudentById(id);

  const [tab, setTab] = useState<ProfileTab>('overview');
  const [editOpen, setEditOpen] = useState(initialEdit);
  const [transferOpen, setTransferOpen] = useState(false);
  const [statusConfirmOpen, setStatusConfirmOpen] = useState(false);
  const [idCardOpen, setIdCardOpen] = useState(false);
  const [attendanceMonth, setAttendanceMonth] = useState(
    getSchoolTodayDate().slice(0, 7),
  );

  if (!student) {
    return (
      <div className="space-y-4">
        <Link href={`${prefix}/students`}>
          <Button variant="outline" size="sm">
            <ArrowLeft className="h-4 w-4" />
            Back to Students
          </Button>
        </Link>
        <ErrorState
          title="Student not found"
          description="The requested student profile does not exist in the current session."
        />
      </div>
    );
  }

  const studentAttendance = attendance
    .filter(
      (a) =>
        a.personType === 'Student' &&
        (a.personId === student.id ||
          (!a.personId &&
            a.personName.toLowerCase() === student.fullName.toLowerCase())),
    )
    .sort((a, b) => b.date.localeCompare(a.date));

  const availableAttendanceMonths = Array.from(
    new Set(studentAttendance.map((a) => a.date.slice(0, 7))),
  ).sort((a, b) => b.localeCompare(a));

  const filteredStudentAttendance =
    attendanceMonth === 'ALL'
      ? studentAttendance
      : studentAttendance.filter((a) => a.date.startsWith(attendanceMonth));

  const attPresent = filteredStudentAttendance.filter(
    (a) => a.status === 'Present',
  ).length;
  const attAbsent = filteredStudentAttendance.filter(
    (a) => a.status === 'Absent',
  ).length;
  const attLate = filteredStudentAttendance.filter(
    (a) => a.status === 'Late',
  ).length;
  const attLeave = filteredStudentAttendance.filter(
    (a) => a.status === 'Leave',
  ).length;
  const attPct = calculateAttendancePercentage(
    attPresent,
    attLate,
    filteredStudentAttendance.length,
  );
  const studentFees = fees.filter(
    (f) =>
      f.admissionNo.toLowerCase() === student.admissionNo.toLowerCase() ||
      f.studentName.toLowerCase() === student.fullName.toLowerCase(),
  );
  const studentMarks = examMarks.filter(
    (m) => m.studentName.toLowerCase() === student.fullName.toLowerCase(),
  );

  const sampleDocuments = [
    {
      name: 'Birth Certificate / B-Form (Sample)',
      type: 'Identity Document',
      status: 'Verified (Mock)',
    },
    {
      name: 'Guardian CNIC Copy (Sample)',
      type: 'Guardian Verification',
      status: 'On File (Mock)',
    },
    {
      name: student.previousSchool
        ? `Leaving Certificate — ${student.previousSchool}`
        : 'Admission Form Signed Copy (Sample)',
      type: 'Admission Record',
      status: 'On File (Mock)',
    },
  ];

  const tabs: { key: ProfileTab; label: string }[] = [
    { key: 'overview', label: 'Overview' },
    { key: 'personal', label: 'Personal Information' },
    { key: 'parent', label: 'Parent / Guardian' },
    { key: 'academic', label: 'Academic Information' },
    { key: 'attendance', label: 'Attendance' },
    { key: 'fees', label: 'Fees' },
    { key: 'exams', label: 'Exams and Results' },
    { key: 'documents', label: 'Documents' },
  ];

  return (
    <div className="space-y-6">
      {/* Profile Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-4">
          {student.photoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={student.photoUrl}
              alt={student.fullName}
              className="h-14 w-14 shrink-0 rounded-full border border-border object-cover"
            />
          ) : (
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-border bg-secondary text-base font-semibold text-foreground">
              {getInitials(student.fullName)}
            </div>
          )}
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                {student.fullName}
              </h2>
              <AdminBadge
                variant={student.status === 'Active' ? 'success' : 'neutral'}
              >
                {student.status}
              </AdminBadge>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              <span className="font-mono">{student.admissionNo}</span> ·{' '}
              {student.className} · {student.section} · Roll #{student.rollNo}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link href={`${prefix}/students`}>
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
            Edit
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setTransferOpen(true)}
          >
            <ArrowRightLeft className="h-3.5 w-3.5" />
            Change Class / Section
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIdCardOpen(true)}
          >
            <CreditCard className="h-3.5 w-3.5" />
            View ID Card
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIdCardOpen(true)}
          >
            <Printer className="h-3.5 w-3.5" />
            Print ID Card
          </Button>
          <Button
            variant={student.status === 'Active' ? 'outline' : 'default'}
            size="sm"
            onClick={() => setStatusConfirmOpen(true)}
          >
            <Power className="h-3.5 w-3.5" />
            {student.status === 'Active' ? 'Deactivate' : 'Activate'}
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div
        role="tablist"
        aria-label="Student profile tabs"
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
              Student Summary
            </h3>
            <dl className="mt-4 grid grid-cols-1 gap-4 text-xs sm:grid-cols-2">
              <div>
                <dt className="text-muted-foreground">Class &amp; Section</dt>
                <dd className="mt-0.5 font-medium text-foreground">
                  {student.className} · {student.section}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Admission Number</dt>
                <dd className="mt-0.5 font-mono font-medium text-foreground">
                  {student.admissionNo}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Father / Guardian</dt>
                <dd className="mt-0.5 font-medium text-foreground">
                  {student.guardianName} ({student.relationship})
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Primary Contact</dt>
                <dd className="mt-0.5 font-medium text-foreground">
                  {student.primaryPhone}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Admission Date</dt>
                <dd className="mt-0.5 font-medium text-foreground">
                  {student.admissionDate}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Emergency Contact</dt>
                <dd className="mt-0.5 font-medium text-foreground">
                  {student.emergencyContact}
                </dd>
              </div>
            </dl>
          </div>

          <div className="space-y-3 rounded-xl border border-border bg-card p-5 shadow-2xs text-xs">
            <h3 className="text-sm font-semibold text-foreground">
              Sample Record Snapshot
            </h3>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Attendance Logs</span>
              <span className="font-semibold">{studentAttendance.length}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Fee Records (Mock)</span>
              <span className="font-semibold">{studentFees.length}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Exam Results</span>
              <span className="font-semibold">{studentMarks.length}</span>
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
              <dd className="mt-0.5 font-medium">{student.fullName}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Date of Birth</dt>
              <dd className="mt-0.5 font-medium">{student.dateOfBirth}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Gender</dt>
              <dd className="mt-0.5 font-medium">{student.gender}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Blood Group</dt>
              <dd className="mt-0.5 font-medium">{student.bloodGroup || '—'}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Student Phone</dt>
              <dd className="mt-0.5 font-medium">
                {student.studentPhone || '—'}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Previous School</dt>
              <dd className="mt-0.5 font-medium">
                {student.previousSchool || '—'}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-muted-foreground">Address</dt>
              <dd className="mt-0.5 font-medium">{student.address}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Medical Notes</dt>
              <dd className="mt-0.5 font-medium">
                {student.medicalNotes || 'None'}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Admission Notes</dt>
              <dd className="mt-0.5 font-medium">
                {student.admissionNotes || 'None'}
              </dd>
            </div>
          </dl>
        </div>
      ) : null}

      {/* 3. Parent / Guardian */}
      {tab === 'parent' ? (
        <div className="rounded-xl border border-border bg-card p-6 shadow-2xs">
          <dl className="grid grid-cols-1 gap-4 text-xs sm:grid-cols-2">
            <div>
              <dt className="text-muted-foreground">Father Name</dt>
              <dd className="mt-0.5 font-medium">{student.fatherName}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Mother Name</dt>
              <dd className="mt-0.5 font-medium">{student.motherName || '—'}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Guardian Name</dt>
              <dd className="mt-0.5 font-medium">{student.guardianName}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Relationship</dt>
              <dd className="mt-0.5 font-medium">{student.relationship}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Primary Contact</dt>
              <dd className="mt-0.5 font-medium">{student.primaryPhone}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Secondary Contact</dt>
              <dd className="mt-0.5 font-medium">
                {student.secondaryPhone || '—'}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Email</dt>
              <dd className="mt-0.5 font-medium">
                {student.guardianEmail || '—'}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Guardian Address</dt>
              <dd className="mt-0.5 font-medium">{student.guardianAddress}</dd>
            </div>
          </dl>
        </div>
      ) : null}

      {/* 4. Academic Information */}
      {tab === 'academic' ? (
        <div className="rounded-xl border border-border bg-card p-6 shadow-2xs">
          <dl className="grid grid-cols-1 gap-4 text-xs sm:grid-cols-2">
            <div>
              <dt className="text-muted-foreground">Admission Number</dt>
              <dd className="mt-0.5 font-mono font-medium">
                {student.admissionNo}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Admission Date</dt>
              <dd className="mt-0.5 font-medium">{student.admissionDate}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Class</dt>
              <dd className="mt-0.5 font-medium">{student.className}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Section</dt>
              <dd className="mt-0.5 font-medium">{student.section}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Roll Number</dt>
              <dd className="mt-0.5 font-medium">{student.rollNo}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Academic Year</dt>
              <dd className="mt-0.5 font-medium">{student.academicYear}</dd>
            </div>
          </dl>
        </div>
      ) : null}

      {/* 5. Attendance */}
      {tab === 'attendance' ? (
        <div className="space-y-4 rounded-xl border border-border bg-card p-5 shadow-2xs">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Info className="h-3.5 w-3.5" />
              <span>
                Attendance history synced from the Student Attendance Register
                (historical class &amp; section preserved).
              </span>
            </div>
            <div className="flex items-center gap-2">
              <label
                htmlFor="stu-att-month"
                className="text-xs font-medium text-muted-foreground"
              >
                Month:
              </label>
              <select
                id="stu-att-month"
                value={attendanceMonth}
                onChange={(e) => setAttendanceMonth(e.target.value)}
                className="h-8 rounded-md border border-border bg-background px-2.5 text-xs outline-none focus:border-ring"
              >
                <option value="ALL">All Months</option>
                {Array.from(
                  new Set([
                    getSchoolTodayDate().slice(0, 7),
                    ...availableAttendanceMonths,
                  ]),
                ).map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            <div className="rounded-lg border border-border bg-muted/20 p-3">
              <p className="text-[11px] text-muted-foreground">Present Days</p>
              <p className="mt-1 text-lg font-semibold text-emerald-700">
                {attPresent}
              </p>
            </div>
            <div className="rounded-lg border border-border bg-muted/20 p-3">
              <p className="text-[11px] text-muted-foreground">Absent Days</p>
              <p className="mt-1 text-lg font-semibold text-rose-700">
                {attAbsent}
              </p>
            </div>
            <div className="rounded-lg border border-border bg-muted/20 p-3">
              <p className="text-[11px] text-muted-foreground">Late Days</p>
              <p className="mt-1 text-lg font-semibold text-amber-700">
                {attLate}
              </p>
            </div>
            <div className="rounded-lg border border-border bg-muted/20 p-3">
              <p className="text-[11px] text-muted-foreground">Leave Days</p>
              <p className="mt-1 text-lg font-semibold text-sky-700">
                {attLeave}
              </p>
            </div>
            <div className="rounded-lg border border-border bg-muted/20 p-3">
              <p className="text-[11px] text-muted-foreground">Attendance %</p>
              <p className="mt-1 text-lg font-semibold text-foreground">
                {attPct}%
              </p>
            </div>
          </div>

          {filteredStudentAttendance.length === 0 ? (
            <p className="text-xs text-muted-foreground">
              No attendance records logged for this student in the selected period.
            </p>
          ) : (
            <div className="overflow-x-auto rounded-lg border border-border">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-border bg-muted/30 font-medium text-muted-foreground">
                    <th className="px-3 py-2.5">Date</th>
                    <th className="px-3 py-2.5">Class &amp; Section</th>
                    <th className="px-3 py-2.5">Status</th>
                    <th className="px-3 py-2.5">Remarks</th>
                    <th className="px-3 py-2.5">Last Updated</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredStudentAttendance.map((a) => (
                    <tr key={a.id} className="hover:bg-muted/20">
                      <td className="whitespace-nowrap px-3 py-2.5 font-medium text-foreground">
                        {a.date}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5 text-muted-foreground">
                        {a.className} ({a.section})
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5">
                        <AdminBadge
                          variant={
                            a.status === 'Present'
                              ? 'success'
                              : a.status === 'Late'
                                ? 'warning'
                                : a.status === 'Leave'
                                  ? 'neutral'
                                  : 'danger'
                          }
                        >
                          {getStatusLabel(a.status)}
                        </AdminBadge>
                      </td>
                      <td className="px-3 py-2.5 text-muted-foreground">
                        {a.remarks || '—'}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5 text-muted-foreground">
                        {a.updatedAt || '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : null}

      {/* 6. Fees */}
      {tab === 'fees' ? (
        <div className="space-y-3 rounded-xl border border-border bg-card p-5 shadow-2xs">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Info className="h-3.5 w-3.5" />
            <span>Sample fee records (mock units — not live transactions).</span>
          </div>
          {studentFees.length === 0 ? (
            <p className="text-xs text-muted-foreground">
              No sample fee records assigned to this student.
            </p>
          ) : (
            <ul className="divide-y divide-border text-xs">
              {studentFees.map((f) => (
                <li key={f.id} className="flex justify-between py-2.5">
                  <span>
                    {f.termLabel} · {f.receiptNo}
                  </span>
                  <span className="font-medium">
                    {f.paidUnits.toLocaleString()} /{' '}
                    {f.amountUnits.toLocaleString()} units ({f.status})
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}

      {/* 7. Exams and Results */}
      {tab === 'exams' ? (
        <div className="space-y-3 rounded-xl border border-border bg-card p-5 shadow-2xs">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Info className="h-3.5 w-3.5" />
            <span>Sample examination results from mock store.</span>
          </div>
          {studentMarks.length === 0 ? (
            <p className="text-xs text-muted-foreground">
              No examination results recorded for this student yet.
            </p>
          ) : (
            <ul className="divide-y divide-border text-xs">
              {studentMarks.map((m) => (
                <li key={m.id} className="flex justify-between py-2.5">
                  <span>
                    {m.examName} · {m.subject}
                  </span>
                  <span className="font-semibold">
                    {m.obtainedMarks} / {m.totalMarks} (Grade {m.grade})
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}

      {/* 8. Documents */}
      {tab === 'documents' ? (
        <div className="space-y-3 rounded-xl border border-border bg-card p-5 shadow-2xs">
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
        <EditStudentModal
          student={student}
          onSave={(input) => {
            const res = updateStudent(student.id, input);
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

      {transferOpen ? (
        <ChangeClassSectionModal
          student={student}
          classes={classes}
          sections={sections}
          onSave={(classId, sectionId) => {
            const res = changeStudentClassSection(
              student.id,
              classId,
              sectionId,
            );
            if (!res.ok) {
              toast.error(res.error);
              return;
            }
            toast.success('Student class and section updated.');
            setTransferOpen(false);
          }}
          onClose={() => setTransferOpen(false)}
        />
      ) : null}

      {statusConfirmOpen ? (
        <ModalDialog
          open
          onClose={() => setStatusConfirmOpen(false)}
          title={
            student.status === 'Active'
              ? `Deactivate ${student.fullName}`
              : `Activate ${student.fullName}`
          }
          description="Status changes preserve all academic, attendance, and fee records."
        >
          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="outline"
              onClick={() => setStatusConfirmOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant={student.status === 'Active' ? 'destructive' : 'default'}
              onClick={() => {
                toggleStudentStatus(student.id);
                toast.success(
                  `${student.fullName} marked ${
                    student.status === 'Active' ? 'Inactive' : 'Active'
                  }.`,
                );
                setStatusConfirmOpen(false);
              }}
            >
              Confirm
            </Button>
          </div>
        </ModalDialog>
      ) : null}

      {idCardOpen ? (
        <StudentIdCardsModal
          students={[student]}
          schoolSetup={schoolSetup}
          onClose={() => setIdCardOpen(false)}
        />
      ) : null}
    </div>
  );
}

function EditStudentModal({
  student,
  onSave,
  onClose,
}: {
  student: SchoolStudent;
  onSave: (input: Omit<SchoolStudent, 'id' | 'className' | 'section'>) => void;
  onClose: () => void;
}) {
  const [fullName, setFullName] = useState(student.fullName);
  const [gender, setGender] = useState<StudentGender>(student.gender);
  const [address, setAddress] = useState(student.address);
  const [fatherName, setFatherName] = useState(student.fatherName);
  const [primaryPhone, setPrimaryPhone] = useState(student.primaryPhone);
  const [rollNo, setRollNo] = useState(student.rollNo);
  const [emergencyContact, setEmergencyContact] = useState(
    student.emergencyContact,
  );

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!fullName.trim() || !primaryPhone.trim() || !address.trim()) {
      toast.error('Full name, address, and primary phone are required.');
      return;
    }
    onSave({
      ...student,
      fullName,
      gender,
      address,
      fatherName,
      guardianName: fatherName,
      primaryPhone,
      rollNo,
      emergencyContact,
    });
  }

  return (
    <ModalDialog
      open
      onClose={onClose}
      title={`Edit ${student.fullName}`}
      description="Update student profile and guardian contact details."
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
            <label className="block text-xs font-medium">Gender</label>
            <select
              value={gender}
              onChange={(e) => setGender(e.target.value as StudentGender)}
              className="mt-1 h-9 w-full rounded-md border border-border bg-background px-3 text-sm"
            >
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium">Father Name *</label>
            <input
              required
              value={fatherName}
              onChange={(e) => setFatherName(e.target.value)}
              className="mt-1 h-9 w-full rounded-md border border-border bg-background px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium">
              Primary Contact *
            </label>
            <input
              required
              value={primaryPhone}
              onChange={(e) => setPrimaryPhone(e.target.value)}
              className="mt-1 h-9 w-full rounded-md border border-border bg-background px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium">Roll Number *</label>
            <input
              required
              value={rollNo}
              onChange={(e) => setRollNo(e.target.value)}
              className="mt-1 h-9 w-full rounded-md border border-border bg-background px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium">
              Emergency Contact *
            </label>
            <input
              required
              value={emergencyContact}
              onChange={(e) => setEmergencyContact(e.target.value)}
              className="mt-1 h-9 w-full rounded-md border border-border bg-background px-3 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium">Address *</label>
            <input
              required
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

function ChangeClassSectionModal({
  student,
  classes,
  sections,
  onSave,
  onClose,
}: {
  student: SchoolStudent;
  classes: { id: string; name: string }[];
  sections: { id: string; classId: string; name: string }[];
  onSave: (classId: string, sectionId: string) => void;
  onClose: () => void;
}) {
  const [classId, setClassId] = useState(student.classId);
  const availableSections = sections.filter((s) => s.classId === classId);
  const [sectionId, setSectionId] = useState(student.sectionId);

  function handleClassChange(nextClassId: string) {
    setClassId(nextClassId);
    const first = sections.find((s) => s.classId === nextClassId);
    setSectionId(first?.id ?? '');
  }

  return (
    <ModalDialog
      open
      onClose={onClose}
      title="Change Class & Section"
      description={`Transfer ${student.fullName} to another class or section.`}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!classId || !sectionId) {
            toast.error('Please select both class and section.');
            return;
          }
          onSave(classId, sectionId);
        }}
        className="space-y-4"
      >
        <div>
          <label className="block text-xs font-medium">Class</label>
          <select
            value={classId}
            onChange={(e) => handleClassChange(e.target.value)}
            className="mt-1 h-9 w-full rounded-md border border-border bg-background px-3 text-sm"
          >
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium">Section</label>
          <select
            value={sectionId}
            onChange={(e) => setSectionId(e.target.value)}
            className="mt-1 h-9 w-full rounded-md border border-border bg-background px-3 text-sm"
          >
            {availableSections.length === 0 ? (
              <option value="">No sections in selected class</option>
            ) : (
              availableSections.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))
            )}
          </select>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">Update Assignment</Button>
        </div>
      </form>
    </ModalDialog>
  );
}
