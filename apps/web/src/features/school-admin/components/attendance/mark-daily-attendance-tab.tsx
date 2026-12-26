'use client';

import {
  AlertTriangle,
  CheckCheck,
  CheckCircle2,
  Edit3,
  Save,
  Users,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { AdminBadge, type BadgeVariant } from '@/components/admin/ui/badge';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { useSchoolAdminStore } from '@/features/school-admin/context/school-admin-store';
import type { StudentAttendanceStatus } from '@/features/school-admin/data/school-admin-mock-data';
import { isSchoolOperatingDay } from '@/features/school-admin/utils/attendance-utils';
import { cn } from '@/lib/utils';

const STATUS_OPTIONS: StudentAttendanceStatus[] = [
  'Present',
  'Absent',
  'Late',
  'Leave',
];

const STATUS_BADGE: Record<StudentAttendanceStatus, BadgeVariant> = {
  Present: 'success',
  Late: 'warning',
  Absent: 'danger',
  Leave: 'neutral',
};

interface MarkDailyAttendanceTabProps {
  selectedDate: string;
  onDateChange: (date: string) => void;
  selectedClassId: string;
  onClassChange: (classId: string) => void;
  selectedSectionId: string;
  onSectionChange: (sectionId: string) => void;
}

interface DraftRow {
  status: StudentAttendanceStatus;
  remarks: string;
}

export function MarkDailyAttendanceTab({
  selectedDate,
  onDateChange,
  selectedClassId,
  onClassChange,
  selectedSectionId,
  onSectionChange,
}: MarkDailyAttendanceTabProps) {
  const {
    classes,
    sections,
    students,
    attendance,
    schoolSetup,
    markClassAttendance,
  } = useSchoolAdminStore();

  const activeClasses = useMemo(
    () => classes.filter((c) => c.status === 'Active'),
    [classes],
  );

  const availableSections = useMemo(() => {
    if (selectedClassId === 'ALL') return [];
    return sections.filter((s) => s.classId === selectedClassId);
  }, [sections, selectedClassId]);

  const enrolledStudents = useMemo(() => {
    if (selectedClassId === 'ALL' || selectedSectionId === 'ALL') return [];
    return students
      .filter(
        (s) =>
          s.status === 'Active' &&
          s.classId === selectedClassId &&
          s.sectionId === selectedSectionId &&
          s.admissionDate <= selectedDate,
      )
      .sort((a, b) => a.rollNo.localeCompare(b.rollNo, undefined, { numeric: true }));
  }, [students, selectedClassId, selectedSectionId, selectedDate]);

  const existingRecordsMap = useMemo(() => {
    const map = new Map<
      string,
      { id: string; status: StudentAttendanceStatus; remarks: string }
    >();
    attendance.forEach((rec) => {
      if (rec.personType === 'Student' && rec.date === selectedDate) {
        map.set(rec.personId, {
          id: rec.id,
          status: rec.status,
          remarks: rec.remarks ?? '',
        });
      }
    });
    return map;
  }, [attendance, selectedDate]);

  const hasSavedAttendance = useMemo(() => {
    return enrolledStudents.some((s) => existingRecordsMap.has(s.id));
  }, [enrolledStudents, existingRecordsMap]);

  const [drafts, setDrafts] = useState<Record<string, DraftRow>>({});
  const [editModeConfirmed, setEditModeConfirmed] = useState(false);
  const [confirmEditOpen, setConfirmEditOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  // Sync draft state whenever date, class, section, or saved attendance changes
  useEffect(() => {
    const next: Record<string, DraftRow> = {};
    enrolledStudents.forEach((stu) => {
      const saved = existingRecordsMap.get(stu.id);
      next[stu.id] = {
        status: saved?.status ?? 'Present',
        remarks: saved?.remarks ?? '',
      };
    });
    setDrafts(next);
    setEditModeConfirmed(false);
    setValidationError(null);
  }, [enrolledStudents, existingRecordsMap, selectedDate, selectedClassId, selectedSectionId]);

  const isOperatingDay = isSchoolOperatingDay(
    selectedDate,
    schoolSetup.workingDays,
  );
  const isLocked = hasSavedAttendance && !editModeConfirmed;

  const handleMarkAllPresent = () => {
    if (isLocked) return;
    setDrafts((prev) => {
      const next = { ...prev };
      enrolledStudents.forEach((stu) => {
        next[stu.id] = {
          status: 'Present',
          remarks: prev[stu.id]?.remarks ?? '',
        };
      });
      return next;
    });
    toast.success('All loaded students marked Present in draft.');
  };

  const handleSave = () => {
    setValidationError(null);
    if (selectedClassId === 'ALL' || selectedSectionId === 'ALL') {
      setValidationError('Please select both a class and a section.');
      return;
    }
    if (enrolledStudents.length === 0) {
      setValidationError('No active enrolled students to save.');
      return;
    }

    setIsSaving(true);
    const entries = enrolledStudents.map((stu) => ({
      studentId: stu.id,
      status: drafts[stu.id]?.status ?? 'Present',
      remarks: drafts[stu.id]?.remarks ?? '',
    }));

    const res = markClassAttendance({
      date: selectedDate,
      classId: selectedClassId,
      sectionId: selectedSectionId,
      entries,
      allowOverwrite: editModeConfirmed,
      markedBy: 'Principal Office',
    });
    setIsSaving(false);

    if (!res.ok) {
      setValidationError(res.error);
      toast.error(res.error);
      return;
    }

    setEditModeConfirmed(false);
    const msg =
      (res.updatedCount ?? 0) > 0
        ? `Updated ${res.updatedCount} and saved ${res.createdCount ?? 0} attendance record(s).`
        : `Saved attendance for ${res.createdCount ?? entries.length} student(s).`;
    toast.success(msg);
  };

  return (
    <div className="space-y-4">
      {/* Selection Bar */}
      <div className="rounded-xl border border-border bg-card p-4 shadow-2xs">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
          <div>
            <label
              htmlFor="mark-att-date"
              className="mb-1 block text-xs font-medium text-muted-foreground"
            >
              Attendance Date
            </label>
            <input
              id="mark-att-date"
              type="date"
              value={selectedDate}
              onChange={(e) => onDateChange(e.target.value)}
              className="h-9 w-full rounded-md border border-border bg-background px-3 text-xs outline-none focus:border-ring"
            />
          </div>

          <div>
            <label
              htmlFor="mark-att-class"
              className="mb-1 block text-xs font-medium text-muted-foreground"
            >
              Class
            </label>
            <select
              id="mark-att-class"
              value={selectedClassId}
              onChange={(e) => {
                const nextClassId = e.target.value;
                onClassChange(nextClassId);
                if (nextClassId === 'ALL') {
                  onSectionChange('ALL');
                } else {
                  const firstSec = sections.find(
                    (s) => s.classId === nextClassId,
                  );
                  onSectionChange(firstSec ? firstSec.id : 'ALL');
                }
              }}
              className="h-9 w-full rounded-md border border-border bg-background px-3 text-xs outline-none focus:border-ring"
            >
              <option value="ALL">Select Class...</option>
              {activeClasses.map((cls) => (
                <option key={cls.id} value={cls.id}>
                  {cls.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="mark-att-section"
              className="mb-1 block text-xs font-medium text-muted-foreground"
            >
              Section
            </label>
            <select
              id="mark-att-section"
              value={selectedSectionId}
              disabled={selectedClassId === 'ALL'}
              onChange={(e) => onSectionChange(e.target.value)}
              className="h-9 w-full rounded-md border border-border bg-background px-3 text-xs outline-none focus:border-ring disabled:opacity-50"
            >
              <option value="ALL">Select Section...</option>
              {availableSections.map((sec) => (
                <option key={sec.id} value={sec.id}>
                  {sec.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={enrolledStudents.length === 0 || isLocked}
              onClick={handleMarkAllPresent}
              className="h-9 w-full gap-1.5"
            >
              <CheckCheck className="h-4 w-4" />
              Mark All Present
            </Button>
          </div>
        </div>

        {!isOperatingDay ? (
          <div className="mt-3 flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>
              {selectedDate} falls outside configured working days (
              {schoolSetup.workingDays}). Verify before recording attendance.
            </span>
          </div>
        ) : null}

        {hasSavedAttendance && !editModeConfirmed ? (
          <div className="mt-3 flex flex-col gap-2 rounded-lg border border-sky-200 bg-sky-50 px-3 py-2.5 text-xs text-sky-900 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-sky-700" />
              <span>
                Attendance for this class, section, and date is already saved.
                Duplicate submission is blocked.
              </span>
            </div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setConfirmEditOpen(true)}
              className="h-8 gap-1.5 border-sky-300 bg-white text-sky-900 hover:bg-sky-100"
            >
              <Edit3 className="h-3.5 w-3.5" />
              Edit Saved Attendance
            </Button>
          </div>
        ) : null}

        {editModeConfirmed ? (
          <div className="mt-3 flex items-center justify-between rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
            <span>
              Edit mode active: saving will update existing records for{' '}
              <strong>{selectedDate}</strong> without creating duplicates.
            </span>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => setEditModeConfirmed(false)}
              className="h-7 text-xs"
            >
              Cancel Edit
            </Button>
          </div>
        ) : null}

        {validationError ? (
          <div
            role="alert"
            className="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800"
          >
            {validationError}
          </div>
        ) : null}
      </div>

      {/* Student Roll List */}
      {selectedClassId === 'ALL' || selectedSectionId === 'ALL' ? (
        <EmptyState
          icon={Users}
          title="Select a class and section"
          description="Choose a class and section above to load active enrolled students for daily attendance."
        />
      ) : enrolledStudents.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No active enrolled students"
          description="There are no active students enrolled in this class and section on the selected date."
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-border bg-card shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/30 text-xs font-medium text-muted-foreground">
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Admission No</th>
                  <th className="px-4 py-3">Roll No</th>
                  <th className="px-4 py-3">Attendance Status</th>
                  <th className="px-4 py-3">Remarks (Optional)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {enrolledStudents.map((stu) => {
                  const rowDraft = drafts[stu.id] ?? {
                    status: 'Present',
                    remarks: '',
                  };
                  const savedRecord = existingRecordsMap.get(stu.id);
                  const initials = stu.fullName
                    .split(' ')
                    .map((p) => p[0])
                    .slice(0, 2)
                    .join('')
                    .toUpperCase();

                  return (
                    <tr key={stu.id} className="hover:bg-muted/20">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {stu.photoUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={stu.photoUrl}
                              alt={stu.fullName}
                              className="h-9 w-9 rounded-full border border-border object-cover"
                            />
                          ) : (
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border bg-muted text-xs font-semibold text-foreground">
                              {initials}
                            </div>
                          )}
                          <div>
                            <div className="font-medium text-foreground">
                              {stu.fullName}
                            </div>
                            {savedRecord ? (
                              <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-muted-foreground">
                                <span>Saved:</span>
                                <AdminBadge variant={STATUS_BADGE[savedRecord.status]}>
                                  {savedRecord.status === 'Leave'
                                    ? 'On Leave'
                                    : savedRecord.status}
                                </AdminBadge>
                              </div>
                            ) : null}
                          </div>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-muted-foreground">
                        {stu.admissionNo}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-xs text-foreground">
                        #{stu.rollNo}
                      </td>
                      <td className="px-4 py-3">
                        <div
                          role="group"
                          aria-label={`Attendance status for ${stu.fullName}`}
                          className="inline-flex flex-wrap gap-1"
                        >
                          {STATUS_OPTIONS.map((opt) => {
                            const active = rowDraft.status === opt;
                            return (
                              <button
                                key={opt}
                                type="button"
                                disabled={isLocked}
                                onClick={() =>
                                  setDrafts((prev) => ({
                                    ...prev,
                                    [stu.id]: {
                                      status: opt,
                                      remarks: prev[stu.id]?.remarks ?? '',
                                    },
                                  }))
                                }
                                className={cn(
                                  'rounded-md border px-2.5 py-1 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60',
                                  active
                                    ? opt === 'Present'
                                      ? 'border-emerald-600 bg-emerald-600 text-white'
                                      : opt === 'Absent'
                                        ? 'border-rose-600 bg-rose-600 text-white'
                                        : opt === 'Late'
                                          ? 'border-amber-600 bg-amber-600 text-white'
                                          : 'border-sky-600 bg-sky-600 text-white'
                                    : 'border-border bg-background text-muted-foreground hover:bg-muted/40 hover:text-foreground',
                                )}
                              >
                                {opt === 'Leave' ? 'On Leave' : opt}
                              </button>
                            );
                          })}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="text"
                          disabled={isLocked}
                          value={rowDraft.remarks}
                          onChange={(e) =>
                            setDrafts((prev) => ({
                              ...prev,
                              [stu.id]: {
                                status: prev[stu.id]?.status ?? 'Present',
                                remarks: e.target.value,
                              },
                            }))
                          }
                          placeholder="Optional note..."
                          aria-label={`Remarks for ${stu.fullName}`}
                          className="h-8 w-full min-w-[160px] rounded-md border border-border bg-background px-2.5 text-xs outline-none focus:border-ring disabled:opacity-60"
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col gap-2 border-t border-border bg-muted/20 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-muted-foreground">
              {enrolledStudents.length} active student(s) loaded for{' '}
              <strong>{selectedDate}</strong>.
            </p>
            <Button
              type="button"
              disabled={isLocked || isSaving}
              onClick={handleSave}
              className="gap-1.5"
            >
              <Save className="h-4 w-4" />
              {isSaving
                ? 'Saving...'
                : editModeConfirmed
                  ? 'Update Attendance'
                  : 'Save Attendance'}
            </Button>
          </div>
        </div>
      )}

      {/* Confirm Edit Dialog */}
      {confirmEditOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-edit-attendance-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-lg">
            <h2
              id="confirm-edit-attendance-title"
              className="text-base font-semibold text-foreground"
            >
              Edit Saved Attendance?
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              Attendance has already been recorded for{' '}
              <strong>{selectedDate}</strong>. Confirming edit mode lets you
              update existing student statuses and remarks without creating
              duplicate records.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setConfirmEditOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={() => {
                  setEditModeConfirmed(true);
                  setConfirmEditOpen(false);
                }}
              >
                Confirm Edit Mode
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
