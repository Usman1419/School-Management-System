'use client';

import { Activity, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { AdminBadge, type BadgeVariant } from '@/components/admin/ui/badge';
import { AdminPageHeader } from '@/components/admin/ui/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import {
  INITIAL_ACTIVITY_LOGS,
  type ActivityLogRecord,
  type ActivitySeverity,
} from '@/features/admin/data/admin-mock-data';

const SEVERITY_VARIANTS: Record<ActivitySeverity, BadgeVariant> = {
  success: 'success',
  warning: 'warning',
  info: 'neutral',
};

export function ActivityLogsView() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<
    'ALL' | ActivityLogRecord['category']
  >('ALL');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return INITIAL_ACTIVITY_LOGS.filter((log) => {
      const matchesSearch =
        q === '' ||
        log.action.toLowerCase().includes(q) ||
        log.actor.toLowerCase().includes(q) ||
        log.target.toLowerCase().includes(q);
      const matchesCat = category === 'ALL' || log.category === category;
      return matchesSearch && matchesCat;
    });
  }, [search, category]);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Activity Logs"
        description="Audit trail of administrative, billing, and security events."
      />

      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 shadow-2xs sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search actor, action, or target..."
            aria-label="Search activity logs"
            className="h-9 w-full rounded-md border border-border bg-background pl-9 pr-3 text-sm outline-none focus:border-ring"
          />
        </div>
        <select
          value={category}
          onChange={(e) =>
            setCategory(
              e.target.value as 'ALL' | ActivityLogRecord['category'],
            )
          }
          aria-label="Filter by category"
          className="h-9 rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
        >
          <option value="ALL">All Categories</option>
          <option value="Institution">Institution</option>
          <option value="Billing">Billing</option>
          <option value="Security">Security</option>
          <option value="System">System</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Activity}
          title="No matching activity logs"
          description="Adjust your search query or category filter."
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-border bg-card shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/30 text-xs font-medium text-muted-foreground">
                  <th className="px-4 py-3">Event</th>
                  <th className="px-4 py-3">Actor</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">IP Address</th>
                  <th className="px-4 py-3 text-right">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((log) => (
                  <tr key={log.id} className="hover:bg-muted/20">
                    <td className="px-4 py-3.5">
                      <div className="font-medium text-foreground">
                        {log.action}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {log.target}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-xs">
                      <div className="font-medium text-foreground">
                        {log.actor}
                      </div>
                      <div className="text-muted-foreground">
                        {log.actorRole}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <AdminBadge variant={SEVERITY_VARIANTS[log.severity]}>
                        {log.category}
                      </AdminBadge>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs text-muted-foreground">
                      {log.ipAddress}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-right text-xs text-muted-foreground">
                      {log.timestamp}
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
