'use client';

import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { ModalDialog } from '@/components/admin/ui/modal-dialog';
import { Button } from '@/components/ui/button';
import { useSchoolAdminStore } from '@/features/school-admin/context/school-admin-store';
import type {
  AcademicEntityStatus,
  SchoolClass,
  SchoolSection,
} from '@/features/school-admin/data/school-admin-mock-data';

export function ClassFormModal({
  initialClass,
  onClose,
}: {
  initialClass?: SchoolClass;
  onClose: () => void;
}) {
  const { staff, addClass, updateClass } = useSchoolAdminStore();
  const teachers = staff.filter(
    (s) => s.role === 'Teacher' || s.role === 'Senior Teacher',
  );

  const [name, setName] = useState(initialClass?.name ?? '');
  const [code, setCode] = useState(initialClass?.code ?? '');
  const [description, setDescription] = useState(
    initialClass?.description ?? '',
  );
  const [classTeacherId, setClassTeacherId] = useState(
    initialClass?.classTeacherId ?? teachers[0]?.id ?? '',
  );
  const [status, setStatus] = useState<AcademicEntityStatus>(
    initialClass?.status ?? 'Active',
  );
  const [error, setError] = useState('');

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim() || !code.trim()) {
      setError('Class name and code are required.');
      return;
    }
    const res = initialClass
      ? updateClass(initialClass.id, {
          name,
          code,
          description,
          classTeacherId,
          status,
        })
      : addClass({
          name,
          code,
          description,
          classTeacherId,
          status,
        });

    if (!res.ok) {
      setError(res.error);
      return;
    }
    toast.success(
      initialClass ? `Updated ${name.trim()}.` : `Created ${name.trim()}.`,
    );
    onClose();
  }

  return (
    <ModalDialog
      open
      onClose={onClose}
      title={initialClass ? `Edit ${initialClass.name}` : 'Add Class'}
      description="Configure school class details and primary class teacher."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-foreground">
              Class Name *
            </label>
            <input
              required
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError('');
              }}
              placeholder="e.g. Class 6"
              className="mt-1 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-foreground">
              Class Code *
            </label>
            <input
              required
              value={code}
              onChange={(e) => {
                setCode(e.target.value.toUpperCase());
                if (error) setError('');
              }}
              placeholder="e.g. CLS-06"
              className="mt-1 h-9 w-full rounded-md border border-border bg-background px-3 font-mono text-sm outline-none focus:border-ring"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-foreground">
              Class Teacher
            </label>
            <select
              value={classTeacherId}
              onChange={(e) => setClassTeacherId(e.target.value)}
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
              Status
            </label>
            <select
              value={status}
              onChange={(e) =>
                setStatus(e.target.value as AcademicEntityStatus)
              }
              className="mt-1 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-foreground">
              Description
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1 w-full rounded-md border border-border bg-background p-3 text-sm outline-none focus:border-ring"
            />
          </div>
        </div>
        {error ? <p className="text-xs text-destructive">{error}</p> : null}
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">
            {initialClass ? 'Save Changes' : 'Create Class'}
          </Button>
        </div>
      </form>
    </ModalDialog>
  );
}

export function DeleteClassDialog({
  target,
  onClose,
}: {
  target: SchoolClass | null;
  onClose: () => void;
}) {
  const { deleteClass } = useSchoolAdminStore();
  const [error, setError] = useState('');

  if (!target) return null;

  function handleConfirm() {
    if (!target) return;
    const res = deleteClass(target.id);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    toast.success(`${target.name} deleted.`);
    onClose();
  }

  return (
    <ModalDialog
      open
      onClose={onClose}
      title={`Delete ${target.name}`}
      description="Classes with linked students, sections, attendance, exams, or lectures cannot be deleted."
    >
      <div className="space-y-4">
        {error ? (
          <div
            role="alert"
            className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-900"
          >
            {error}
          </div>
        ) : null}
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={handleConfirm}>
            Confirm Delete
          </Button>
        </div>
      </div>
    </ModalDialog>
  );
}

export function SectionFormModal({
  classId,
  initialSection,
  onClose,
}: {
  classId: string;
  initialSection?: SchoolSection;
  onClose: () => void;
}) {
  const { staff, addSection, updateSection } = useSchoolAdminStore();
  const teachers = staff.filter(
    (s) => s.role === 'Teacher' || s.role === 'Senior Teacher',
  );

  const [name, setName] = useState(initialSection?.name ?? '');
  const [classTeacherId, setClassTeacherId] = useState(
    initialSection?.classTeacherId ?? teachers[0]?.id ?? '',
  );
  const [room, setRoom] = useState(initialSection?.room ?? '');
  const [studentCount, setStudentCount] = useState(
    String(initialSection?.studentCount ?? 0),
  );
  const [error, setError] = useState('');

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim() || !room.trim()) {
      setError('Section name and room are required.');
      return;
    }
    const payload = {
      classId,
      name,
      classTeacherId,
      room,
      studentCount: Math.max(0, Number(studentCount) || 0),
    };
    const res = initialSection
      ? updateSection(initialSection.id, payload)
      : addSection(payload);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    toast.success(
      initialSection
        ? `Updated ${name.trim()}.`
        : `Added ${name.trim()} to class.`,
    );
    onClose();
  }

  return (
    <ModalDialog
      open
      onClose={onClose}
      title={initialSection ? `Edit ${initialSection.name}` : 'Add Section'}
      description="Section names must be unique within their class."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-foreground">
              Section Name *
            </label>
            <input
              required
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError('');
              }}
              placeholder="e.g. Section A"
              className="mt-1 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-foreground">
              Room *
            </label>
            <input
              required
              value={room}
              onChange={(e) => setRoom(e.target.value)}
              placeholder="e.g. Room 101"
              className="mt-1 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-foreground">
              Class Teacher
            </label>
            <select
              value={classTeacherId}
              onChange={(e) => setClassTeacherId(e.target.value)}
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
              Student Capacity / Count
            </label>
            <input
              type="number"
              min={0}
              value={studentCount}
              onChange={(e) => setStudentCount(e.target.value)}
              className="mt-1 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
            />
          </div>
        </div>
        {error ? <p className="text-xs text-destructive">{error}</p> : null}
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">
            {initialSection ? 'Save Section' : 'Add Section'}
          </Button>
        </div>
      </form>
    </ModalDialog>
  );
}

export function DeleteSectionDialog({
  target,
  onClose,
}: {
  target: SchoolSection | null;
  onClose: () => void;
}) {
  const { deleteSection } = useSchoolAdminStore();
  const [error, setError] = useState('');

  if (!target) return null;

  function handleConfirm() {
    if (!target) return;
    const res = deleteSection(target.id);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    toast.success(`${target.name} removed.`);
    onClose();
  }

  return (
    <ModalDialog
      open
      onClose={onClose}
      title={`Delete ${target.name}`}
      description="Sections with enrolled students or scheduled lectures cannot be deleted."
    >
      <div className="space-y-4">
        {error ? (
          <div
            role="alert"
            className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-900"
          >
            {error}
          </div>
        ) : null}
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={handleConfirm}>
            Confirm Delete
          </Button>
        </div>
      </div>
    </ModalDialog>
  );
}
