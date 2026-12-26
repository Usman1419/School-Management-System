'use client';

import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { ModalDialog } from '@/components/admin/ui/modal-dialog';
import { Button } from '@/components/ui/button';
import { useAdminStore } from '@/features/admin/context/admin-store-context';
import type { Plan } from '@/features/admin/data/admin-mock-data';

export function TogglePlanStatusDialog({
  plan,
  onClose,
}: {
  plan: Plan | null;
  onClose: () => void;
}) {
  const { togglePlanStatus } = useAdminStore();

  if (!plan) return null;

  const isDeactivating = plan.status === 'Active';

  function handleConfirm() {
    if (!plan) return;
    togglePlanStatus(plan.id);
    toast.success(
      `${plan.name} has been ${isDeactivating ? 'deactivated' : 'activated'}.`,
    );
    onClose();
  }

  return (
    <ModalDialog
      open={Boolean(plan)}
      onClose={onClose}
      title={isDeactivating ? 'Deactivate Plan' : 'Activate Plan'}
      description={
        isDeactivating
          ? `Deactivating "${plan.name}" prevents it from being selected for new subscriptions or plan changes. Existing subscriptions will NOT be cancelled or modified.`
          : `Activating "${plan.name}" makes it available for new institution subscriptions and plan changes.`
      }
    >
      <div className="flex justify-end gap-2 pt-2">
        <Button variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button
          variant={isDeactivating ? 'destructive' : 'default'}
          onClick={handleConfirm}
        >
          {isDeactivating ? 'Confirm Deactivation' : 'Confirm Activation'}
        </Button>
      </div>
    </ModalDialog>
  );
}

export function DuplicatePlanDialog({
  plan,
  onDuplicated,
  onClose,
}: {
  plan: Plan | null;
  onDuplicated?: (created: Plan) => void;
  onClose: () => void;
}) {
  const { duplicatePlan, isPlanNameTaken } = useAdminStore();
  const [name, setName] = useState(plan ? `${plan.name} (Copy)` : '');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!plan) return null;

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!plan || submitting) return;
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setError('Plan name must be at least 2 characters.');
      return;
    }
    if (isPlanNameTaken(trimmed)) {
      setError('A plan with this name already exists.');
      return;
    }
    setSubmitting(true);
    const created = duplicatePlan(plan.id, trimmed);
    if (created) {
      toast.success(`Duplicated "${plan.name}" as "${created.name}" (Inactive).`);
      onDuplicated?.(created);
    }
    onClose();
  }

  return (
    <ModalDialog
      open={Boolean(plan)}
      onClose={onClose}
      title={`Duplicate ${plan.name}`}
      description="Create an independent copy with its own ID and editable name. New duplicates start as Inactive."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="dup-plan-name"
            className="block text-xs font-medium text-foreground"
          >
            New Plan Name *
          </label>
          <input
            id="dup-plan-name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (error) setError('');
            }}
            className="mt-1.5 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
          />
          {error ? (
            <p className="mt-1 text-xs text-destructive">{error}</p>
          ) : null}
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button
            type="button"
            variant="outline"
            disabled={submitting}
            onClick={onClose}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={submitting}>
            {submitting ? 'Duplicating...' : 'Duplicate Plan'}
          </Button>
        </div>
      </form>
    </ModalDialog>
  );
}
