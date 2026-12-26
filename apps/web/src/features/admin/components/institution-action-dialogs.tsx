'use client';

import { useRef, useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { ModalDialog } from '@/components/admin/ui/modal-dialog';
import { Button } from '@/components/ui/button';
import { useAdminStore } from '@/features/admin/context/admin-store-context';
import type { Institution } from '@/features/admin/data/admin-mock-data';
import { cn } from '@/lib/utils';

interface SuspendDialogProps {
  institution: Institution | null;
  onClose: () => void;
}

export function SuspendInstitutionDialog({
  institution,
  onClose,
}: SuspendDialogProps) {
  const { suspendInstitution } = useAdminStore();
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  function handleClose() {
    if (submitting) return;
    setReason('');
    setError('');
    onClose();
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!institution || submitting) return;
    const trimmed = reason.trim();
    if (!trimmed) {
      setError('Suspension reason is required.');
      textareaRef.current?.focus();
      return;
    }
    if (trimmed.length < 5) {
      setError('Please enter a suspension reason (at least 5 characters).');
      textareaRef.current?.focus();
      return;
    }
    setSubmitting(true);
    suspendInstitution(institution.id, trimmed);
    toast.success(`${institution.name} has been suspended.`);
    setReason('');
    setError('');
    setSubmitting(false);
    onClose();
  }

  return (
    <ModalDialog
      open={Boolean(institution)}
      onClose={handleClose}
      title="Suspend Institution"
      description={
        institution
          ? `Suspending ${institution.name} preserves all data and disables tenant access until reactivated.`
          : undefined
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="suspend-reason"
            className="block text-xs font-medium text-foreground"
          >
            Reason for suspension *
          </label>
          <textarea
            ref={textareaRef}
            id="suspend-reason"
            rows={3}
            value={reason}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'suspend-reason-error' : undefined}
            onChange={(e) => {
              setReason(e.target.value);
              if (error) setError('');
            }}
            placeholder="e.g. Overdue subscription invoice or policy review..."
            className={cn(
              'mt-1.5 w-full rounded-md border bg-background p-3 text-sm outline-none focus:border-ring',
              error ? 'border-destructive' : 'border-border',
            )}
          />
          {error ? (
            <p
              id="suspend-reason-error"
              role="alert"
              className="mt-1 text-xs text-destructive"
            >
              {error}
            </p>
          ) : null}
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button
            type="button"
            variant="outline"
            disabled={submitting}
            onClick={handleClose}
          >
            Cancel
          </Button>
          <Button type="submit" variant="destructive" disabled={submitting}>
            {submitting ? 'Suspending...' : 'Confirm Suspension'}
          </Button>
        </div>
      </form>
    </ModalDialog>
  );
}

interface ArchiveDialogProps {
  institution: Institution | null;
  onClose: () => void;
}

export function ArchiveInstitutionDialog({
  institution,
  onClose,
}: ArchiveDialogProps) {
  const { archiveInstitution } = useAdminStore();

  function handleConfirm() {
    if (!institution) return;
    archiveInstitution(institution.id);
    toast.success(`${institution.name} has been archived.`);
    onClose();
  }

  return (
    <ModalDialog
      open={Boolean(institution)}
      onClose={onClose}
      title="Archive Institution"
      description={
        institution
          ? `Archive ${institution.name}? Historical records will be preserved in read-only state.`
          : undefined
      }
    >
      <div className="flex justify-end gap-2 pt-2">
        <Button variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button variant="destructive" onClick={handleConfirm}>
          Archive Institution
        </Button>
      </div>
    </ModalDialog>
  );
}
