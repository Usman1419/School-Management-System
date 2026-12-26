'use client';

import { FileText, Upload, X } from 'lucide-react';
import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import { toast } from 'sonner';
import { ModalDialog } from '@/components/admin/ui/modal-dialog';
import { Button } from '@/components/ui/button';
import { useSchoolAdminStore } from '@/features/school-admin/context/school-admin-store';
import type {
  HomeworkAttachment,
  HomeworkItem,
} from '@/features/school-admin/data/school-admin-mock-data';
import { getSchoolTodayDate } from '@/features/school-admin/utils/attendance-utils';

interface HomeworkFormModalProps {
  open: boolean;
  onClose: () => void;
  editingHomework?: HomeworkItem | null;
}

export function HomeworkFormModal({
  open,
  onClose,
  editingHomework,
}: HomeworkFormModalProps) {
  const {
    classes,
    sections,
    subjectItems,
    staff,
    createHomework,
    updateHomework,
  } = useSchoolAdminStore();

  const activeClasses = useMemo(
    () => classes.filter((c) => c.status === 'Active'),
    [classes],
  );
  const teachers = useMemo(
    () =>
      staff.filter(
        (s) => s.employmentCategory === 'Teaching' && s.status === 'Active',
      ),
    [staff],
  );

  const today = getSchoolTodayDate();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [classId, setClassId] = useState('');
  const [sectionId, setSectionId] = useState('');
  const [subject, setSubject] = useState('');
  const [teacherName, setTeacherName] = useState('');
  const [assignedDate, setAssignedDate] = useState(today);
  const [dueDate, setDueDate] = useState(today);
  const [maxMarks, setMaxMarks] = useState('');
  const [attachment, setAttachment] = useState<HomeworkAttachment | undefined>(
    undefined,
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    if (editingHomework) {
      const matchedClass =
        classes.find((c) => c.id === editingHomework.classId) ??
        classes.find((c) => c.name === editingHomework.className) ??
        activeClasses[0];
      const matchedSec =
        sections.find((s) => s.id === editingHomework.sectionId) ??
        sections.find(
          (s) =>
            s.classId === matchedClass?.id &&
            s.name === editingHomework.section,
        ) ??
        sections.find((s) => s.classId === matchedClass?.id);

      setTitle(editingHomework.title);
      setDescription(editingHomework.description);
      setClassId(matchedClass?.id ?? '');
      setSectionId(matchedSec?.id ?? '');
      setSubject(editingHomework.subject);
      setTeacherName(editingHomework.teacherName);
      setAssignedDate(editingHomework.assignedDate ?? today);
      setDueDate(editingHomework.dueDate);
      setMaxMarks(
        editingHomework.maxMarks !== undefined
          ? String(editingHomework.maxMarks)
          : '',
      );
      setAttachment(editingHomework.attachment);
    } else {
      const defCls = activeClasses[0];
      const defSec = defCls
        ? sections.find((s) => s.classId === defCls.id)
        : undefined;
      setTitle('');
      setDescription('');
      setClassId(defCls?.id ?? '');
      setSectionId(defSec?.id ?? '');
      setSubject(subjectItems[0]?.name ?? 'Mathematics');
      setTeacherName(teachers[0]?.fullName ?? '');
      setAssignedDate(today);
      setDueDate(today);
      setMaxMarks('');
      setAttachment(undefined);
    }
  }, [
    open,
    editingHomework,
    classes,
    sections,
    activeClasses,
    subjectItems,
    teachers,
    today,
  ]);

  const classSections = useMemo(
    () => sections.filter((s) => s.classId === classId),
    [sections, classId],
  );

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const kb = Math.max(1, Math.round(file.size / 1024));
    const sizeLabel =
      kb >= 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`;
    const isImage = file.type.startsWith('image/');
    if (isImage) {
      const reader = new FileReader();
      reader.onload = () => {
        setAttachment({
          name: file.name,
          sizeLabel,
          type: file.type,
          previewUrl: typeof reader.result === 'string' ? reader.result : undefined,
        });
      };
      reader.readAsDataURL(file);
    } else {
      setAttachment({
        name: file.name,
        sizeLabel,
        type: file.type || 'application/octet-stream',
      });
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (dueDate < assignedDate) {
      const msg = 'Due date cannot be earlier than the assignment date.';
      setError(msg);
      toast.error(msg);
      return;
    }

    const parsedMarks =
      maxMarks.trim() === '' ? undefined : Number(maxMarks.trim());

    const matchedSubj = subjectItems.find(
      (s) => s.name.toLowerCase() === subject.trim().toLowerCase(),
    );
    const matchedTeacher = teachers.find(
      (t) => t.fullName.toLowerCase() === teacherName.trim().toLowerCase(),
    );

    const payload = {
      title,
      description,
      classId,
      sectionId,
      subject,
      subjectId: matchedSubj?.id,
      teacherName,
      teacherId: matchedTeacher?.id,
      assignedDate,
      dueDate,
      maxMarks: parsedMarks,
      attachment,
    };

    const res = editingHomework
      ? updateHomework(editingHomework.id, payload)
      : createHomework(payload);

    if (!res.ok) {
      setError(res.error);
      toast.error(res.error);
      return;
    }

    toast.success(
      editingHomework
        ? 'Homework assignment updated.'
        : 'Homework assigned to class.',
    );
    onClose();
  };

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title={editingHomework ? 'Edit Homework' : 'Create Homework'}
      description="Assign homework instructions, due date, and optional marks."
    >
      <form onSubmit={handleSubmit} className="space-y-3">
        {error ? (
          <div
            role="alert"
            className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800"
          >
            {error}
          </div>
        ) : null}

        <div>
          <label
            htmlFor="hw-title"
            className="block text-xs font-medium text-foreground"
          >
            Homework Title *
          </label>
          <input
            id="hw-title"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Quadratic Equations Exercise 4.2"
            className="mt-1 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="hw-class"
              className="block text-xs font-medium text-foreground"
            >
              Class *
            </label>
            <select
              id="hw-class"
              value={classId}
              onChange={(e) => {
                const nextCls = e.target.value;
                setClassId(nextCls);
                const firstSec = sections.find((s) => s.classId === nextCls);
                setSectionId(firstSec?.id ?? '');
              }}
              className="mt-1 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
            >
              {activeClasses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="hw-section"
              className="block text-xs font-medium text-foreground"
            >
              Section *
            </label>
            <select
              id="hw-section"
              value={sectionId}
              onChange={(e) => setSectionId(e.target.value)}
              className="mt-1 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
            >
              {classSections.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="hw-subject"
              className="block text-xs font-medium text-foreground"
            >
              Subject *
            </label>
            <select
              id="hw-subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="mt-1 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
            >
              {subjectItems.map((s) => (
                <option key={s.id} value={s.name}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="hw-teacher"
              className="block text-xs font-medium text-foreground"
            >
              Assigned Teacher *
            </label>
            <select
              id="hw-teacher"
              value={teacherName}
              onChange={(e) => setTeacherName(e.target.value)}
              className="mt-1 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
            >
              {teachers.map((t) => (
                <option key={t.id} value={t.fullName}>
                  {t.fullName}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="hw-assigned-date"
              className="block text-xs font-medium text-foreground"
            >
              Assignment Date *
            </label>
            <input
              id="hw-assigned-date"
              type="date"
              required
              value={assignedDate}
              onChange={(e) => setAssignedDate(e.target.value)}
              className="mt-1 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
            />
          </div>

          <div>
            <label
              htmlFor="hw-due-date"
              className="block text-xs font-medium text-foreground"
            >
              Due Date *
            </label>
            <input
              id="hw-due-date"
              type="date"
              required
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="mt-1 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="hw-marks"
              className="block text-xs font-medium text-foreground"
            >
              Optional Max Marks
            </label>
            <input
              id="hw-marks"
              type="number"
              min={0}
              value={maxMarks}
              onChange={(e) => setMaxMarks(e.target.value)}
              placeholder="e.g. 20"
              className="mt-1 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
            />
          </div>

          <div>
            <label
              htmlFor="hw-attachment"
              className="block text-xs font-medium text-foreground"
            >
              Attachment (Optional)
            </label>
            <label
              htmlFor="hw-attachment"
              className="mt-1 flex h-9 cursor-pointer items-center gap-2 rounded-md border border-dashed border-border bg-muted/20 px-3 text-xs text-muted-foreground hover:bg-muted/40"
            >
              <Upload className="h-3.5 w-3.5" />
              <span className="truncate">
                {attachment ? attachment.name : 'Upload file or image'}
              </span>
              <input
                id="hw-attachment"
                type="file"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>
          </div>
        </div>

        {attachment ? (
          <div className="flex items-center justify-between rounded-lg border border-border bg-muted/20 p-2.5 text-xs">
            <div className="flex items-center gap-2.5 min-w-0">
              {attachment.previewUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={attachment.previewUrl}
                  alt={attachment.name}
                  className="h-10 w-10 rounded border border-border object-cover"
                />
              ) : (
                <FileText className="h-5 w-5 shrink-0 text-muted-foreground" />
              )}
              <div className="min-w-0">
                <p className="truncate font-medium text-foreground">
                  {attachment.name}
                </p>
                <p className="text-[11px] text-muted-foreground">
                  {attachment.sizeLabel}
                </p>
              </div>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Remove attachment"
              onClick={() => setAttachment(undefined)}
              className="h-7 w-7"
            >
              <X className="h-3.5 w-3.5" />
            </Button>
          </div>
        ) : null}

        <div>
          <label
            htmlFor="hw-description"
            className="block text-xs font-medium text-foreground"
          >
            Description / Instructions *
          </label>
          <textarea
            id="hw-description"
            required
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Write clear instructions for students..."
            className="mt-1 w-full rounded-md border border-border bg-background p-3 text-sm outline-none focus:border-ring"
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">
            {editingHomework ? 'Save Changes' : 'Assign Homework'}
          </Button>
        </div>
      </form>
    </ModalDialog>
  );
}
