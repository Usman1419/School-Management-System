'use client';

import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { ModalDialog } from '@/components/admin/ui/modal-dialog';
import { Button } from '@/components/ui/button';
import { useSchoolAdminStore } from '@/features/school-admin/context/school-admin-store';
import {
  LECTURE_DAYS,
  type LectureDay,
  type SchoolLecture,
} from '@/features/school-admin/data/school-admin-mock-data';

export function LectureFormModal({
  defaultClassId,
  initialLecture,
  onClose,
}: {
  defaultClassId?: string;
  initialLecture?: SchoolLecture;
  onClose: () => void;
}) {
  const {
    classes,
    sections,
    subjectItems,
    staff,
    addLecture,
    updateLecture,
  } = useSchoolAdminStore();

  const teachers = staff.filter(
    (s) => s.role === 'Teacher' || s.role === 'Senior Teacher',
  );

  const [classId, setClassId] = useState(
    initialLecture?.classId ?? defaultClassId ?? classes[0]?.id ?? '',
  );

  const classSections = sections.filter((s) => s.classId === classId);
  const [sectionId, setSectionId] = useState(
    initialLecture?.sectionId ?? classSections[0]?.id ?? '',
  );
  const [subjectId, setSubjectId] = useState(
    initialLecture?.subjectId ?? subjectItems[0]?.id ?? '',
  );
  const [teacherId, setTeacherId] = useState(
    initialLecture?.teacherId ?? teachers[0]?.id ?? '',
  );
  const [day, setDay] = useState<LectureDay>(initialLecture?.day ?? 'Monday');
  const [startTime, setStartTime] = useState(
    initialLecture?.startTime ?? '08:00',
  );
  const [endTime, setEndTime] = useState(initialLecture?.endTime ?? '08:45');
  const [room, setRoom] = useState(initialLecture?.room ?? 'Room 101');
  const [error, setError] = useState('');

  function handleClassChange(nextClassId: string) {
    setClassId(nextClassId);
    const nextSections = sections.filter((s) => s.classId === nextClassId);
    setSectionId(nextSections[0]?.id ?? '');
    if (error) setError('');
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!classId || !sectionId || !subjectId || !teacherId || !room.trim()) {
      setError('All lecture fields (including section and room) are required.');
      return;
    }

    const payload = {
      classId,
      sectionId,
      subjectId,
      teacherId,
      day,
      startTime,
      endTime,
      room,
    };

    const res = initialLecture
      ? updateLecture(initialLecture.id, payload)
      : addLecture(payload);

    if (!res.ok) {
      setError(res.error);
      return;
    }
    toast.success(
      initialLecture
        ? 'Lecture updated in timetable.'
        : 'Lecture added to timetable.',
    );
    onClose();
  }

  return (
    <ModalDialog
      open
      onClose={onClose}
      title={initialLecture ? 'Edit Lecture' : 'Add Lecture'}
      description="Schedule a lecture with automatic teacher and section conflict detection."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-foreground">
              Class *
            </label>
            <select
              value={classId}
              onChange={(e) => handleClassChange(e.target.value)}
              className="mt-1 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
            >
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-foreground">
              Section *
            </label>
            <select
              value={sectionId}
              onChange={(e) => {
                setSectionId(e.target.value);
                if (error) setError('');
              }}
              className="mt-1 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
            >
              {classSections.length === 0 ? (
                <option value="">No sections in class</option>
              ) : (
                classSections.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))
              )}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-foreground">
              Subject *
            </label>
            <select
              value={subjectId}
              onChange={(e) => setSubjectId(e.target.value)}
              className="mt-1 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
            >
              {subjectItems.map((sub) => (
                <option key={sub.id} value={sub.id}>
                  {sub.name} ({sub.code})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-foreground">
              Teacher *
            </label>
            <select
              value={teacherId}
              onChange={(e) => {
                setTeacherId(e.target.value);
                if (error) setError('');
              }}
              className="mt-1 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
            >
              {teachers.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.fullName}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-foreground">
              Day of Week *
            </label>
            <select
              value={day}
              onChange={(e) => {
                setDay(e.target.value as LectureDay);
                if (error) setError('');
              }}
              className="mt-1 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
            >
              {LECTURE_DAYS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-foreground">
              Room *
            </label>
            <input
              required
              value={room}
              onChange={(e) => setRoom(e.target.value)}
              className="mt-1 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-foreground">
              Start Time *
            </label>
            <input
              type="time"
              required
              value={startTime}
              onChange={(e) => {
                setStartTime(e.target.value);
                if (error) setError('');
              }}
              className="mt-1 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-foreground">
              End Time *
            </label>
            <input
              type="time"
              required
              value={endTime}
              onChange={(e) => {
                setEndTime(e.target.value);
                if (error) setError('');
              }}
              className="mt-1 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
            />
          </div>
        </div>

        {error ? (
          <div
            role="alert"
            className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-900"
          >
            {error}
          </div>
        ) : null}

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">
            {initialLecture ? 'Save Lecture' : 'Add Lecture'}
          </Button>
        </div>
      </form>
    </ModalDialog>
  );
}

export function DeleteLectureDialog({
  target,
  onClose,
}: {
  target: SchoolLecture | null;
  onClose: () => void;
}) {
  const { deleteLecture } = useSchoolAdminStore();

  if (!target) return null;

  return (
    <ModalDialog
      open
      onClose={onClose}
      title="Delete Lecture"
      description={`Remove this ${target.day} (${target.startTime}–${target.endTime}) lecture from the timetable?`}
    >
      <div className="flex justify-end gap-2 pt-2">
        <Button variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button
          variant="destructive"
          onClick={() => {
            deleteLecture(target.id);
            toast.success('Lecture removed from timetable.');
            onClose();
          }}
        >
          Confirm Delete
        </Button>
      </div>
    </ModalDialog>
  );
}
