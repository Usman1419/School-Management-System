'use client';

import { Bell, CheckCheck } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { AdminBadge } from '@/components/admin/ui/badge';
import { AdminPageHeader } from '@/components/admin/ui/page-header';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import {
  INITIAL_NOTIFICATIONS,
  type AdminNotificationItem,
} from '@/features/admin/data/admin-mock-data';
import { cn } from '@/lib/utils';

export function NotificationsView() {
  const [items, setItems] = useState<AdminNotificationItem[]>(
    INITIAL_NOTIFICATIONS,
  );

  const unreadCount = items.filter((n) => !n.read).length;

  function markAllRead() {
    setItems((prev) => prev.map((n) => ({ ...n, read: true })));
    toast.success('All notifications marked as read.');
  }

  function toggleRead(id: string) {
    setItems((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: !n.read } : n)),
    );
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Notifications"
        description="System alerts, billing events, and institution onboarding updates."
        actions={
          <Button
            variant="outline"
            disabled={unreadCount === 0}
            onClick={markAllRead}
          >
            <CheckCheck className="h-4 w-4" />
            Mark all as read ({unreadCount})
          </Button>
        }
      />

      {items.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No notifications"
          description="You are all caught up."
        />
      ) : (
        <div className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card shadow-2xs">
          {items.map((item) => (
            <div
              key={item.id}
              className={cn(
                'flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center',
                !item.read && 'bg-muted/20',
              )}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  {!item.read ? (
                    <span className="h-2 w-2 rounded-full bg-primary" />
                  ) : null}
                  <h3 className="text-sm font-semibold text-foreground">
                    {item.title}
                  </h3>
                  <AdminBadge variant="neutral">{item.category}</AdminBadge>
                </div>
                <p className="text-xs text-muted-foreground">{item.message}</p>
                <p className="text-[11px] text-muted-foreground">
                  {item.createdAt}
                </p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => toggleRead(item.id)}
              >
                {item.read ? 'Mark unread' : 'Mark read'}
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
