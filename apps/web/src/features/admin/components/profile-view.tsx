'use client';

import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { AdminBadge } from '@/components/admin/ui/badge';
import { AdminPageHeader } from '@/components/admin/ui/page-header';
import { Button } from '@/components/ui/button';

export function ProfileView() {
  const [name, setName] = useState('Alex Morgan');
  const [email, setEmail] = useState('superadmin@luminalms.io');
  const [timezone, setTimezone] = useState('UTC');

  function handleSave(e: FormEvent) {
    e.preventDefault();
    toast.success('Profile updated (preview mode).');
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="My Profile"
        description="Manage your Super Admin account details and preferences."
      />

      <div className="max-w-2xl rounded-xl border border-border bg-card p-6 shadow-2xs">
        <div className="flex items-center gap-4 border-b border-border pb-5">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-secondary text-base font-semibold text-foreground">
            SA
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-semibold text-foreground">
                {name}
              </h3>
              <AdminBadge variant="default">Super Admin</AdminBadge>
            </div>
            <p className="text-xs text-muted-foreground">{email}</p>
          </div>
        </div>

        <form onSubmit={handleSave} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="prof-name"
                className="block text-xs font-medium text-foreground"
              >
                Full Name
              </label>
              <input
                id="prof-name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1.5 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
              />
            </div>
            <div>
              <label
                htmlFor="prof-email"
                className="block text-xs font-medium text-foreground"
              >
                Email Address
              </label>
              <input
                id="prof-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
              />
            </div>
            <div>
              <label
                htmlFor="prof-tz"
                className="block text-xs font-medium text-foreground"
              >
                Timezone
              </label>
              <select
                id="prof-tz"
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className="mt-1.5 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
              >
                <option value="UTC">UTC</option>
                <option value="America/New_York">America/New_York</option>
                <option value="Europe/London">Europe/London</option>
                <option value="Asia/Karachi">Asia/Karachi</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end border-t border-border pt-4">
            <Button type="submit">Update Profile</Button>
          </div>
        </form>
      </div>
    </div>
  );
}
