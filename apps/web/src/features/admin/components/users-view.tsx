'use client';

import { Ban, CheckCircle2, Plus, Search, Users } from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { AdminBadge, type BadgeVariant } from '@/components/admin/ui/badge';
import { ModalDialog } from '@/components/admin/ui/modal-dialog';
import { AdminPageHeader } from '@/components/admin/ui/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import {
  INITIAL_USERS,
  type PlatformUser,
  type PlatformUserRole,
  type UserStatus,
} from '@/features/admin/data/admin-mock-data';

const USER_STATUS_VARIANTS: Record<UserStatus, BadgeVariant> = {
  Active: 'success',
  Inactive: 'neutral',
  Suspended: 'danger',
};

export function UsersView() {
  const [users, setUsers] = useState<PlatformUser[]>(INITIAL_USERS);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'ALL' | PlatformUserRole>('ALL');
  const [inviteOpen, setInviteOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newRole, setNewRole] = useState<PlatformUserRole>('Institution Admin');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      const matchesSearch =
        q === '' ||
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.institutionName.toLowerCase().includes(q);
      const matchesRole = roleFilter === 'ALL' || u.role === roleFilter;
      return matchesSearch && matchesRole;
    });
  }, [users, search, roleFilter]);

  function handleToggleSuspend(user: PlatformUser) {
    const nextStatus: UserStatus =
      user.status === 'Suspended' ? 'Active' : 'Suspended';
    setUsers((prev) =>
      prev.map((u) => (u.id === user.id ? { ...u, status: nextStatus } : u)),
    );
    toast.success(`${user.name} status updated to ${nextStatus}.`);
  }

  function handleInvite(e: FormEvent) {
    e.preventDefault();
    if (!newName.trim() || !newEmail.trim()) return;
    const created: PlatformUser = {
      id: `usr-${Date.now()}`,
      name: newName.trim(),
      email: newEmail.trim(),
      role: newRole,
      institutionName: 'Lumina Platform',
      institutionType: 'Platform',
      status: 'Active',
      lastActive: 'Just now',
    };
    setUsers((prev) => [created, ...prev]);
    setNewName('');
    setNewEmail('');
    setInviteOpen(false);
    toast.success(`Invited ${created.name} (preview mode).`);
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Users"
        description="Inspect platform administrators and institution-level user accounts."
        actions={
          <Button onClick={() => setInviteOpen(true)}>
            <Plus className="h-4 w-4" />
            Invite User
          </Button>
        }
      />

      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 shadow-2xs sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search users or institutions..."
            aria-label="Search users"
            className="h-9 w-full rounded-md border border-border bg-background pl-9 pr-3 text-sm outline-none focus:border-ring"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) =>
            setRoleFilter(e.target.value as 'ALL' | PlatformUserRole)
          }
          aria-label="Filter by role"
          className="h-9 rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
        >
          <option value="ALL">All Roles</option>
          <option value="Super Admin">Super Admin</option>
          <option value="Institution Admin">Institution Admin</option>
          <option value="Teacher">Teacher</option>
          <option value="Accountant">Accountant</option>
          <option value="Student">Student</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No users match your search"
          description="Try a different name, email, or role filter."
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-border bg-card shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/30 text-xs font-medium text-muted-foreground">
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Institution</th>
                  <th className="px-4 py-3">Last Active</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((user) => (
                  <tr key={user.id} className="hover:bg-muted/20">
                    <td className="px-4 py-3.5">
                      <div className="font-medium text-foreground">
                        {user.name}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {user.email}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-xs font-medium text-foreground">
                      {user.role}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-xs text-muted-foreground">
                      {user.institutionName} ({user.institutionType})
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-xs text-muted-foreground">
                      {user.lastActive}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <AdminBadge variant={USER_STATUS_VARIANTS[user.status]}>
                        {user.status}
                      </AdminBadge>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        disabled={user.role === 'Super Admin'}
                        onClick={() => handleToggleSuspend(user)}
                        aria-label={`Toggle status for ${user.name}`}
                        className="h-8 w-8"
                      >
                        {user.status === 'Suspended' ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        ) : (
                          <Ban className="h-4 w-4 text-muted-foreground" />
                        )}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ModalDialog
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        title="Invite Platform User"
        description="Preview-only user invitation form."
      >
        <form onSubmit={handleInvite} className="space-y-4">
          <div>
            <label
              htmlFor="inv-name"
              className="block text-xs font-medium text-foreground"
            >
              Full Name
            </label>
            <input
              id="inv-name"
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="mt-1 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
            />
          </div>
          <div>
            <label
              htmlFor="inv-email"
              className="block text-xs font-medium text-foreground"
            >
              Email Address
            </label>
            <input
              id="inv-email"
              type="email"
              required
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              className="mt-1 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
            />
          </div>
          <div>
            <label
              htmlFor="inv-role"
              className="block text-xs font-medium text-foreground"
            >
              Role
            </label>
            <select
              id="inv-role"
              value={newRole}
              onChange={(e) => setNewRole(e.target.value as PlatformUserRole)}
              className="mt-1 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
            >
              <option value="Institution Admin">Institution Admin</option>
              <option value="Teacher">Teacher</option>
              <option value="Accountant">Accountant</option>
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setInviteOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Send Invite</Button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
