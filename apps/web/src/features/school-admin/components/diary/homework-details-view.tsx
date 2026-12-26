'use client';

import {
  ArrowLeft,
  CheckCircle2,
  FileText,
  FlaskConical,
  Pencil,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useMemo, useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { AdminBadge } from '@/components/admin/ui/badge';
import { ModalDialog } from '@/components/admin/ui/modal-dialog';
import { ErrorState } from '@/components/shared/error-state';
import { Button } from '@/components/ui/button';
import { getHomeworkStatus } from '@/features/school-admin/components/diary/diary-dashboard-section';
import { useSchoolAdminStore } from '@/features/school-admin/context/school-admin-store';
import type {
  HomeworkSubmission,
  HomeworkSubmissionStatus,
} from '@/features/school-admin/data/school-admin-mock-data';
import { getSchoolTodayDate } from '@/features/school-admin/utils/attendance-utils';

export function HomeworkDetailsView({ id }: { id: string }) {
  const pathname = usePathname();
  const backHref = pathname.startsWith('/school-admin/diary-homework')
    ? '/school-admin/diary-homework'
    : pathname.startsWith('/school-admin/diary')
      ? '/school-admin/diary'
      : '/diary';

  const {
    getHomeworkById,
    homeworkSubmissions,
    students,
    updateHomeworkSubmission,
    simulateStudentSubmission,
  } = useSchoolAdminStore();

  const homework = getHomeworkById(id);

  // Simulation controls
  const [simStudentId, setSimStudentId] = useState('');
  const [simText, setSimText] = useState(
    'Completed all assigned exercises and attached notebook photos.',
  );
  const simAttachment = 'homework-scan.jpg';

  // Staff grading modal
  const [gradingTarget, setGradingTarget] = useState<HomeworkSubmission | null>(
    null,
  );
  const [gradeStatus, setGradeStatus] =
    useState<HomeworkSubmissionStatus>('Graded');
  const [gradeMarks, setGradeMarks] = useState('');
  const [gradeFeedback, setGradeFeedback] = useState('');

  const classStudents = useMemo(() => {
    if (!homework) return [];
    return students.filter(
      (s) =>
        s.status === 'Active' &&
        (homework.classId
          ? s.classId === homework.classId
          : s.className === homework.className) &&
        (homework.sectionId
          ? s.sectionId === homework.sectionId
          : s.section === homework.section),
    );
  }, [homework, students]);

  const submissions = useMemo(() => {
    if (!homework) return [];
    return homeworkSubmissions.filter((s) => s.homeworkId === homework.id);
  }, [homework, homeworkSubmissions]);

  if (!homework) {
    return (
      <div className="space-y-4">
        <Link href={backHref}>
          <Button variant="outline" size="sm">
            <ArrowLeft className="h-4 w-4" />
            Back to Diary &amp; Homework
          </Button>
        </Link>
        <ErrorState
          title="Homework assignment not found"
          description="This homework assignment does not exist or was deleted."
        />
      </div>
    );
  }

  const today = getSchoolTodayDate();
  const status = getHomeworkStatus(homework, today);
  const selectedSimStudentId = simStudentId || classStudents[0]?.id || '';

  const handleSimulate = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedSimStudentId) {
      toast.error('No active enrolled students found in this class/section.');
      return;
    }
    const res = simulateStudentSubmission({
      homeworkId: homework.id,
      studentId: selectedSimStudentId,
      submissionText: simText,
      attachmentName: simAttachment,
    });
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    toast.success('Simulated student submission recorded (demo mode).');
  };

  const openGradingModal = (sub: HomeworkSubmission) => {
    setGradingTarget(sub);
    setGradeStatus(sub.status === 'Pending' ? 'Graded' : sub.status);
    setGradeMarks(
      sub.marksObtained !== undefined ? String(sub.marksObtained) : '',
    );
    setGradeFeedback(sub.teacherFeedback ?? '');
  };

  const handleSaveGrade = (e: FormEvent) => {
    e.preventDefault();
    if (!gradingTarget) return;
    const parsed =
      gradeMarks.trim() === '' ? undefined : Number(gradeMarks.trim());
    const res = updateHomeworkSubmission({
      id: gradingTarget.id,
      status: gradeStatus,
      marksObtained: parsed,
      teacherFeedback: gradeFeedback,
    });
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    toast.success(`Updated submission for ${gradingTarget.studentName}.`);
    setGradingTarget(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link href={backHref}>
          <Button variant="outline" size="sm">
            <ArrowLeft className="h-4 w-4" />
            Back to Diary &amp; Homework
          </Button>
        </Link>
        <AdminBadge
          variant={
            status === 'Completed'
              ? 'success'
              : status === 'Overdue'
                ? 'danger'
                : 'neutral'
          }
        >
          {status} · {homework.submissionsCount}/{homework.totalStudents}{' '}
          Submitted
        </AdminBadge>
      </div>

      {/* Assignment Overview */}
      <div className="rounded-xl border border-border bg-card p-5 shadow-2xs">
        <h1 className="text-lg font-semibold text-foreground">
          {homework.title}
        </h1>
        <p className="mt-1 text-xs text-muted-foreground">
          {homework.className} · {homework.section} · {homework.subject} ·
          Teacher: {homework.teacherName}
        </p>

        <dl className="mt-4 grid grid-cols-2 gap-3 rounded-lg border border-border bg-muted/20 p-3 text-xs sm:grid-cols-4">
          <div>
            <dt className="text-muted-foreground">Assigned Date</dt>
            <dd className="mt-0.5 font-medium text-foreground">
              {homework.assignedDate || '—'}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Due Date</dt>
            <dd className="mt-0.5 font-medium text-foreground">
              {homework.dueDate}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Max Marks</dt>
            <dd className="mt-0.5 font-medium text-foreground">
              {homework.maxMarks !== undefined ? homework.maxMarks : 'Ungraded'}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Last Updated</dt>
            <dd className="mt-0.5 font-medium text-foreground">
              {homework.updatedAt || '—'}
            </dd>
          </div>
        </dl>

        <div className="mt-4 space-y-2">
          <h2 className="text-xs font-semibold text-foreground">
            Instructions
          </h2>
          <p className="text-xs leading-relaxed text-muted-foreground">
            {homework.description}
          </p>
        </div>

        {homework.attachment ? (
          <div className="mt-4 flex items-center gap-3 rounded-lg border border-border bg-muted/20 p-3 text-xs">
            {homework.attachment.previewUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={homework.attachment.previewUrl}
                alt={homework.attachment.name}
                className="h-12 w-12 rounded border border-border object-cover"
              />
            ) : (
              <FileText className="h-5 w-5 text-muted-foreground" />
            )}
            <div>
              <p className="font-medium text-foreground">
                Attachment: {homework.attachment.name}
              </p>
              <p className="text-[11px] text-muted-foreground">
                {homework.attachment.sizeLabel}
              </p>
            </div>
          </div>
        ) : (
          <div className="mt-4 rounded-lg border border-dashed border-border bg-muted/10 px-3 py-2.5 text-xs text-muted-foreground">
            No attachment provided for this assignment.
          </div>
        )}
      </div>

      {/* Student Submission Simulation (Demo Only) */}
      <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-amber-900">
          <FlaskConical className="h-4 w-4" />
          <span>
            Simulated Student Submission (Demo Only — No Student Auth)
          </span>
        </div>
        <p className="mt-1 text-[11px] text-amber-800">
          Simulate a student submitting homework to test submission tracking and
          staff grading. Simulated records are tagged separately below.
        </p>

        <form
          onSubmit={handleSimulate}
          className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-4"
        >
          <select
            value={selectedSimStudentId}
            onChange={(e) => setSimStudentId(e.target.value)}
            aria-label="Select student for simulated submission"
            className="h-9 rounded-md border border-amber-300 bg-white px-3 text-xs outline-none focus:border-ring"
          >
            {classStudents.length === 0 ? (
              <option value="">No enrolled students</option>
            ) : (
              classStudents.map((stu) => (
                <option key={stu.id} value={stu.id}>
                  {stu.fullName} ({stu.admissionNo})
                </option>
              ))
            )}
          </select>

          <input
            type="text"
            value={simText}
            onChange={(e) => setSimText(e.target.value)}
            placeholder="Sample submission note..."
            aria-label="Simulated submission note"
            className="h-9 rounded-md border border-amber-300 bg-white px-3 text-xs outline-none focus:border-ring sm:col-span-2"
          />

          <Button
            type="submit"
            size="sm"
            disabled={classStudents.length === 0}
            className="h-9 gap-1.5 text-xs"
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            Simulate Submission
          </Button>
        </form>
      </div>

      {/* Student Submissions Table */}
      <div className="overflow-hidden rounded-xl border border-border bg-card shadow-2xs">
        <div className="border-b border-border px-4 py-3">
          <h2 className="text-sm font-semibold text-foreground">
            Class Submissions ({submissions.length})
          </h2>
        </div>

        {submissions.length === 0 ? (
          <p className="p-4 text-xs text-muted-foreground">
            No submission rows found for this assignment.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/30 text-xs font-medium text-muted-foreground">
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Submitted Work Preview</th>
                  <th className="px-4 py-3">Marks</th>
                  <th className="px-4 py-3">Teacher Feedback</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {submissions.map((sub) => (
                  <tr key={sub.id} className="hover:bg-muted/20">
                    <td className="px-4 py-3">
                      <div className="font-medium text-foreground">
                        {sub.studentName}
                      </div>
                      <div className="font-mono text-[11px] text-muted-foreground">
                        {sub.admissionNo}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <AdminBadge
                          variant={
                            sub.status === 'Graded' || sub.status === 'Submitted'
                              ? 'success'
                              : sub.status === 'Late'
                                ? 'warning'
                                : 'neutral'
                          }
                        >
                          {sub.status}
                        </AdminBadge>
                        {sub.isSimulated ? (
                          <AdminBadge variant="warning">Simulated</AdminBadge>
                        ) : null}
                      </div>
                    </td>
                    <td className="max-w-xs px-4 py-3 text-xs text-muted-foreground">
                      {sub.submissionText ? (
                        <div>
                          <p className="line-clamp-2 text-foreground">
                            {sub.submissionText}
                          </p>
                          <p className="mt-0.5 text-[11px] text-muted-foreground">
                            {sub.submittedAt || ''}
                            {sub.attachmentName ? ` · ${sub.attachmentName}` : ''}
                          </p>
                        </div>
                      ) : (
                        'Not submitted yet'
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-xs font-medium text-foreground">
                      {sub.marksObtained !== undefined
                        ? homework.maxMarks !== undefined
                          ? `${sub.marksObtained} / ${homework.maxMarks}`
                          : sub.marksObtained
                        : '—'}
                    </td>
                    <td className="max-w-xs px-4 py-3 text-xs text-muted-foreground">
                      {sub.teacherFeedback || '—'}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => openGradingModal(sub)}
                        className="h-8 gap-1 text-xs"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Update / Grade
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Staff Grading / Status Modal */}
      <ModalDialog
        open={Boolean(gradingTarget)}
        onClose={() => setGradingTarget(null)}
        title="Update Submission & Marks"
        description={
          gradingTarget
            ? `${gradingTarget.studentName} (${gradingTarget.admissionNo})`
            : ''
        }
      >
        <form onSubmit={handleSaveGrade} className="space-y-3">
          <div>
            <label
              htmlFor="sub-status"
              className="block text-xs font-medium text-foreground"
            >
              Submission Status
            </label>
            <select
              id="sub-status"
              value={gradeStatus}
              onChange={(e) =>
                setGradeStatus(e.target.value as HomeworkSubmissionStatus)
              }
              className="mt-1 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
            >
              <option value="Pending">Pending</option>
              <option value="Submitted">Submitted</option>
              <option value="Late">Late</option>
              <option value="Graded">Graded</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="sub-marks"
              className="block text-xs font-medium text-foreground"
            >
              Marks Obtained{' '}
              {homework.maxMarks !== undefined
                ? `(Max: ${homework.maxMarks})`
                : ''}
            </label>
            <input
              id="sub-marks"
              type="number"
              min={0}
              max={homework.maxMarks}
              value={gradeMarks}
              onChange={(e) => setGradeMarks(e.target.value)}
              className="mt-1 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
            />
          </div>

          <div>
            <label
              htmlFor="sub-feedback"
              className="block text-xs font-medium text-foreground"
            >
              Teacher Feedback
            </label>
            <textarea
              id="sub-feedback"
              rows={3}
              value={gradeFeedback}
              onChange={(e) => setGradeFeedback(e.target.value)}
              placeholder="Write feedback for student/parent..."
              className="mt-1 w-full rounded-md border border-border bg-background p-3 text-sm outline-none focus:border-ring"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setGradingTarget(null)}
            >
              Cancel
            </Button>
            <Button type="submit">Save Grade</Button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
