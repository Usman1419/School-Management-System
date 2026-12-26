'use client';

import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { ModalDialog } from '@/components/admin/ui/modal-dialog';
import { Button } from '@/components/ui/button';
import { useSchoolAdminStore } from '@/features/school-admin/context/school-admin-store';
import type {
  AcademicEntityStatus,
  SchoolSubject,
} from '@/features/school-admin/data/school-admin-mock-data';

export function SubjectFormModal({
  initialSubject,
  onClose,
}: {
  initialSubject?: SchoolSubject;
  onClose: () => void;
}) {
  const { classes, staff, addSubject, updateSubject } = useSchoolAdminStore();
  const teachers = staff.filter(
    (s) => s.role === 'Teacher' || s.role === 'Senior Teacher',
  );

  const [name, setName] = useState(initialSubject?.name ?? '');
  const [code, setCode] = useState(initialSubject?.code ?? '');
  const [description, setDescription] = useState(
    initialSubject?.description ?? '',
  );
  const [teacherId, setTeacherId] = useState(
    initialSubject?.teacherId ?? teachers[0]?.id ?? '',
  );
  const [assignedClassIds, setAssignedClassIds] = useState<string[]>(
    initialSubject?.assignedClassIds ?? [],
  );
  const [status, setStatus] = useState<AcademicEntityStatus>(
    initialSubject?.status ?? 'Active',
  );
  const [error, setError] = useState('');

  function toggleClass(classId: string) {
    setAssignedClassIds((prev) =>
      prev.includes(classId)
        ? prev.filter((id) => id !== classId)
        : [...prev, classId],
    );
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim() || !code.trim()) {
      setError('Subject name and code are required.');
      return;
    }
    const payload = {
      name,
      code,
      description,
      assignedClassIds,
      teacherId,
      status,
    };
    const res = initialSubject
      ? updateSubject(initialSubject.id, payload)
      : addSubject(payload);

    if (!res.ok) {
      setError(res.error);
      return;
    }
    toast.success(
      initialSubject
        ? `Updated ${name.trim()}.`
        : `Created subject ${name.trim()}.`,
    );
    onClose();
  }

  return (
    <ModalDialog
      open
      onClose={onClose}
      title={initialSubject ? `Edit ${initialSubject.name}` : 'Add Subject'}
      description="Configure subject details, teacher, and assigned classes."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-foreground">
              Subject Name *
            </label>
            <input
              required
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError('');
              }}
              placeholder="e.g. Biology"
              className="mt-1 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-foreground">
              Subject Code *
            </label>
            <input
              required
              value={code}
              onChange={(e) => {
                setCode(e.target.value.toUpperCase());
                if (error) setError('');
              }}
              placeholder="e.g. BIO-104"
              className="mt-1 h-9 w-full rounded-md border border-border bg-background px-3 font-mono text-sm outline-none focus:border-ring"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-foreground">
              Assigned Teacher
            </label>
            <select
              value={teacherId}
              onChange={(e) => setTeacherId(e.target.value)}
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
            <input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
            />
          </div>
          <div className="sm:col-span-2">
            <span className="block text-xs font-medium text-foreground">
              Assign to Classes
            </span>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {classes.map((cls) => (
                <label
                  key={cls.id}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border px-2.5 py-1 text-xs hover:bg-muted/40"
                >
                  <input
                    type="checkbox"
                    checked={assignedClassIds.includes(cls.id)}
                    onChange={() => toggleClass(cls.id)}
                    className="h-3.5 w-3.5 accent-zinc-900"
                  />
                  {cls.name}
                </label>
              ))}
            </div>
          </div>
        </div>
        {error ? <p className="text-xs text-destructive">{error}</p> : null}
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">
            {initialSubject ? 'Save Subject' : 'Create Subject'}
          </Button>
        </div>
      </form>
    </ModalDialog>
  );
}

export function DeleteSubjectDialog({
  target,
  onClose,
}: {
  target: SchoolSubject | null;
  onClose: () => void;
}) {
  const { deleteSubject } = useSchoolAdminStore();
  const [error, setError] = useState('');

  if (!target) return null;

  function handleConfirm() {
    if (!target) return;
    const res = deleteSubject(target.id);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    toast.success(`Subject ${target.name} deleted.`);
    onClose();
  }

  return (
    <ModalDialog
      open
      onClose={onClose}
      title={`Delete ${target.name}`}
      description="Subjects scheduled in the timetable cannot be deleted until those lectures are removed."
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
