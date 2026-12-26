'use client';

import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { AdminPageHeader } from '@/components/admin/ui/page-header';
import { Button } from '@/components/ui/button';

export function SettingsView() {
  const [platformName, setPlatformName] = useState('Lumina LMS');
  const [supportEmail, setSupportEmail] = useState('support@luminalms.io');
  const [trialDays, setTrialDays] = useState('14');
  const [allowSelfSignup, setAllowSelfSignup] = useState(true);
  const [maintenanceMode, setMaintenanceMode] = useState(false);

  function handleSave(e: FormEvent) {
    e.preventDefault();
    toast.success('Platform settings saved (preview mode).');
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Platform Settings"
        description="Configure global defaults, trial windows, and onboarding controls."
      />

      <form
        onSubmit={handleSave}
        className="max-w-2xl space-y-5 rounded-xl border border-border bg-card p-6 shadow-2xs"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="set-name"
              className="block text-xs font-medium text-foreground"
            >
              Platform Name
            </label>
            <input
              id="set-name"
              value={platformName}
              onChange={(e) => setPlatformName(e.target.value)}
              className="mt-1.5 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
            />
          </div>
          <div>
            <label
              htmlFor="set-email"
              className="block text-xs font-medium text-foreground"
            >
              Support Email
            </label>
            <input
              id="set-email"
              type="email"
              value={supportEmail}
              onChange={(e) => setSupportEmail(e.target.value)}
              className="mt-1.5 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
            />
          </div>
          <div>
            <label
              htmlFor="set-trial"
              className="block text-xs font-medium text-foreground"
            >
              Default Trial Period (days)
            </label>
            <input
              id="set-trial"
              type="number"
              min={0}
              max={60}
              value={trialDays}
              onChange={(e) => setTrialDays(e.target.value)}
              className="mt-1.5 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
            />
          </div>
        </div>

        <div className="space-y-3 border-t border-border pt-4">
          <label className="flex items-center justify-between gap-4 text-sm">
            <div>
              <span className="font-medium text-foreground">
                Allow Institution Self-Registration
              </span>
              <p className="text-xs text-muted-foreground">
                Permits new Schools and Colleges to request onboarding.
              </p>
            </div>
            <input
              type="checkbox"
              checked={allowSelfSignup}
              onChange={(e) => setAllowSelfSignup(e.target.checked)}
              className="h-4 w-4 accent-zinc-900"
            />
          </label>

          <label className="flex items-center justify-between gap-4 text-sm">
            <div>
              <span className="font-medium text-foreground">
                Platform Maintenance Mode
              </span>
              <p className="text-xs text-muted-foreground">
                Temporarily displays a maintenance banner across all tenants.
              </p>
            </div>
            <input
              type="checkbox"
              checked={maintenanceMode}
              onChange={(e) => setMaintenanceMode(e.target.checked)}
              className="h-4 w-4 accent-zinc-900"
            />
          </label>
        </div>

        <div className="flex justify-end border-t border-border pt-4">
          <Button type="submit">Save Settings</Button>
        </div>
      </form>
    </div>
  );
}
