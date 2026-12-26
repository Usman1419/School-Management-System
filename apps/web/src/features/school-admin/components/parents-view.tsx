'use client';

import { Search, Smartphone } from 'lucide-react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { AdminBadge } from '@/components/admin/ui/badge';
import { AdminPageHeader } from '@/components/admin/ui/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { useSchoolAdminStore } from '@/features/school-admin/context/school-admin-store';

export function ParentsView() {
  const { parents, toggleParentAppStatus } = useSchoolAdminStore();
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return parents.filter(
      (p) =>
        q === '' ||
        p.fullName.toLowerCase().includes(q) ||
        p.phone.toLowerCase().includes(q) ||
        p.linkedStudents.some((s) => s.toLowerCase().includes(q)),
    );
  }, [parents, search]);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="People"
        title="Parents App"
        description="Manage parent portal accounts and student-parent relationships."
      />

      <div className="rounded-xl border border-border bg-card p-4 shadow-2xs">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search parent, phone, or student..."
            className="h-9 w-full rounded-md border border-border bg-background pl-9 pr-3 text-sm outline-none focus:border-ring"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Smartphone}
          title="No parent accounts found"
          description="Adjust your search query."
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-border bg-card shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/30 text-xs font-medium text-muted-foreground">
                  <th className="px-4 py-3">Parent</th>
                  <th className="px-4 py-3">Linked Students</th>
                  <th className="px-4 py-3">Last Login</th>
                  <th className="px-4 py-3">App Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-muted/20">
                    <td className="px-4 py-3.5">
                      <div className="font-medium text-foreground">
                        {p.fullName}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {p.phone} · {p.email}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-foreground">
                      {p.linkedStudents.join(', ')}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-xs text-muted-foreground">
                      {p.lastLogin}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <AdminBadge
                        variant={
                          p.appStatus === 'Active' ? 'success' : 'warning'
                        }
                      >
                        {p.appStatus}
                      </AdminBadge>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          toggleParentAppStatus(p.id);
                          toast.success(`Updated app access for ${p.fullName}.`);
                        }}
                        className="h-8"
                      >
                        {p.appStatus === 'Active'
                          ? 'Set Pending'
                          : 'Activate App'}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
