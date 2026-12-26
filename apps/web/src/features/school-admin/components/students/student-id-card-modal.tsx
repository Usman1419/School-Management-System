'use client';

import { Printer } from 'lucide-react';
import { ModalDialog } from '@/components/admin/ui/modal-dialog';
import { Button } from '@/components/ui/button';
import type {
  SchoolSetupData,
  SchoolStudent,
} from '@/features/school-admin/data/school-admin-mock-data';

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}

export function StudentIdCardPreview({
  student,
  schoolSetup,
}: {
  student: SchoolStudent;
  schoolSetup: SchoolSetupData;
}) {
  const schoolInitial = schoolSetup.schoolName.trim()[0]?.toUpperCase() || 'D';

  return (
    <article className="overflow-hidden rounded-xl border border-border bg-card shadow-xs break-inside-avoid">
      <div className="flex items-center justify-between bg-primary px-4 py-3 text-primary-foreground">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-foreground/15 text-xs font-bold">
            {schoolInitial}
          </div>
          <div>
            <p className="text-xs font-bold leading-tight">
              {schoolSetup.schoolName}
            </p>
            <p className="text-[10px] opacity-80">{schoolSetup.location}</p>
          </div>
        </div>
        <span className="rounded bg-primary-foreground/15 px-1.5 py-0.5 text-[10px] font-medium">
          STUDENT ID
        </span>
      </div>

      <div className="space-y-3 p-4 text-xs">
        <div className="flex items-center gap-3">
          {student.photoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={student.photoUrl}
              alt={student.fullName}
              className="h-14 w-14 shrink-0 rounded-lg border border-border object-cover"
            />
          ) : (
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg border border-border bg-secondary text-sm font-bold text-foreground">
              {getInitials(student.fullName)}
            </div>
          )}
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-foreground">
              {student.fullName}
            </p>
            <p className="text-muted-foreground">
              {student.className} · {student.section}
            </p>
            <p className="font-mono text-[11px] text-muted-foreground">
              {student.admissionNo}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 border-t border-border pt-2.5 text-[11px]">
          <div>
            <span className="text-muted-foreground">Roll No</span>
            <p className="font-medium text-foreground">{student.rollNo}</p>
          </div>
          <div>
            <span className="text-muted-foreground">Guardian Contact</span>
            <p className="font-medium text-foreground">
              {student.primaryPhone}
            </p>
          </div>
          <div className="col-span-2 flex items-center justify-between border-t border-border/60 pt-2 text-[10px] text-muted-foreground">
            <span>Valid: {schoolSetup.academicYear}</span>
            <span>Emergency: {student.emergencyContact}</span>
          </div>
        </div>
      </div>
    </article>
  );
}

export function StudentIdCardsModal({
  students,
  schoolSetup,
  onClose,
}: {
  students: SchoolStudent[];
  schoolSetup: SchoolSetupData;
  onClose: () => void;
}) {
  if (students.length === 0) return null;

  return (
    <ModalDialog
      open
      onClose={onClose}
      title={
        students.length === 1
          ? `Student ID Card · ${students[0]?.fullName ?? ''}`
          : `Bulk Student ID Cards (${students.length})`
      }
      description="Preview before printing via your browser print dialog."
    >
      <div className="space-y-4">
        <div className="grid max-h-[60vh] grid-cols-1 gap-4 overflow-y-auto pr-1 sm:grid-cols-2">
          {students.map((stu) => (
            <StudentIdCardPreview
              key={stu.id}
              student={stu}
              schoolSetup={schoolSetup}
            />
          ))}
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-border pt-3 print:hidden">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          <Button onClick={() => window.print()}>
            <Printer className="h-4 w-4" />
            Print ID Card{students.length > 1 ? 's' : ''}
          </Button>
        </div>
      </div>
    </ModalDialog>
  );
}
