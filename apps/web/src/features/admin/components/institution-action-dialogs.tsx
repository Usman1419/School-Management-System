'use client';

import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { ModalDialog } from '@/components/admin/ui/modal-dialog';
import { Button } from '@/components/ui/button';
import { useAdminStore } from '@/features/admin/context/admin-store-context';
import type { Institution } from '@/features/admin/data/admin-mock-data';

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

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!institution) return;
    if (reason.trim().length < 5) {
      setError('Please enter a suspension reason (at least 5 characters).');
      return;
    }
    suspendInstitution(institution.id, reason);
    toast.success(`${institution.name} has been suspended.`);
    setReason('');
    setError('');
    onClose();
  }

  return (
    <ModalDialog
      open={Boolean(institution)}
      onClose={() => {
        setReason('');
        setError('');
        onClose();
      }}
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
            id="suspend-reason"
            rows={3}
            value={reason}
            onChange={(e) => {
              setReason(e.target.value);
              if (error) setError('');
            }}
            placeholder="e.g. Overdue subscription invoice or policy review..."
            className="mt-1.5 w-full rounded-md border border-border bg-background p-3 text-sm outline-none focus:border-ring"
          />
          {error ? (
            <p className="mt-1 text-xs text-destructive">{error}</p>
          ) : null}
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="destructive">
            Confirm Suspension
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
