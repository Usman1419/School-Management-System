'use client';

import { Send } from 'lucide-react';
import { useMemo, useState } from 'react';
import { AdminBadge } from '@/components/admin/ui/badge';
import { AdminPageHeader } from '@/components/admin/ui/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { useSchoolAdminStore } from '@/features/school-admin/context/school-admin-store';

export function SentMessagesView() {
  const { sentMessages } = useSchoolAdminStore();
  const [channelFilter, setChannelFilter] = useState('ALL');

  const filtered = useMemo(() => {
    return sentMessages.filter(
      (m) => channelFilter === 'ALL' || m.channel === channelFilter,
    );
  }, [sentMessages, channelFilter]);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="System"
        title="Sent Messages"
        description="History and delivery status of school broadcasts (mock delivery)."
      />

      <div className="flex items-center justify-between rounded-xl border border-border bg-card p-4 shadow-2xs">
        <span className="text-xs text-muted-foreground">
          {filtered.length} message log{filtered.length === 1 ? '' : 's'}
        </span>
        <select
          value={channelFilter}
          onChange={(e) => setChannelFilter(e.target.value)}
          aria-label="Filter by channel"
          className="h-9 rounded-md border border-border bg-background px-3 text-xs outline-none focus:border-ring"
        >
          <option value="ALL">All Channels</option>
          <option value="App Notification">App Notification</option>
          <option value="Notice Alert">Notice Alert</option>
          <option value="SMS (Mock)">SMS (Mock)</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Send}
          title="No messages found"
          description="Try selecting a different channel filter."
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-border bg-card shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/30 text-xs font-medium text-muted-foreground">
                  <th className="px-4 py-3">Subject</th>
                  <th className="px-4 py-3">Recipient Group</th>
                  <th className="px-4 py-3">Channel</th>
                  <th className="px-4 py-3">Recipients</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Sent At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((msg) => (
                  <tr key={msg.id} className="hover:bg-muted/20">
                    <td className="px-4 py-3.5 font-medium text-foreground">
                      {msg.subject}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-foreground">
                      {msg.recipientGroup}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-xs text-muted-foreground">
                      {msg.channel}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-xs tabular-nums">
                      {msg.recipientsCount}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <AdminBadge
                        variant={
                          msg.status === 'Delivered' ? 'success' : 'warning'
                        }
                      >
                        {msg.status}
                      </AdminBadge>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-right text-xs text-muted-foreground">
                      {msg.sentAt}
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
