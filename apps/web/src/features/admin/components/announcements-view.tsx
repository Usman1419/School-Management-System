'use client';

import { Megaphone, Plus } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { AdminBadge, type BadgeVariant } from '@/components/admin/ui/badge';
import { ModalDialog } from '@/components/admin/ui/modal-dialog';
import { AdminPageHeader } from '@/components/admin/ui/page-header';
import { Button } from '@/components/ui/button';
import {
  INITIAL_ANNOUNCEMENTS,
  type AnnouncementItem,
} from '@/features/admin/data/admin-mock-data';

const ANN_STATUS_VARIANTS: Record<AnnouncementItem['status'], BadgeVariant> = {
  Published: 'success',
  Scheduled: 'warning',
  Draft: 'neutral',
};

export function AnnouncementsView() {
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>(
    INITIAL_ANNOUNCEMENTS,
  );
  const [createOpen, setCreateOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [audience, setAudience] =
    useState<AnnouncementItem['audience']>('All Institutions');

  function handlePublish(e: FormEvent) {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;
    const item: AnnouncementItem = {
      id: `ann-${Date.now()}`,
      title: title.trim(),
      body: body.trim(),
      audience,
      status: 'Published',
      publishedAt: new Date().toISOString().slice(0, 10),
    };
    setAnnouncements((prev) => [item, ...prev]);
    setTitle('');
    setBody('');
    setCreateOpen(false);
    toast.success('Announcement published (preview mode).');
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Announcements"
        description="Broadcast release notes, billing notices, and maintenance windows to Schools and Colleges."
        actions={
          <Button onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" />
            New Announcement
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-4">
        {announcements.map((ann) => (
          <article
            key={ann.id}
            className="rounded-xl border border-border bg-card p-5 shadow-2xs"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                  <Megaphone className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-foreground">
                    {ann.title}
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    {ann.audience} · {ann.publishedAt}
                  </p>
                </div>
              </div>
              <AdminBadge variant={ANN_STATUS_VARIANTS[ann.status]}>
                {ann.status}
              </AdminBadge>
            </div>
            <p className="mt-3 text-sm text-muted-foreground">{ann.body}</p>
          </article>
        ))}
      </div>

      <ModalDialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Platform Announcement"
        description="Send an update to selected institution types."
      >
        <form onSubmit={handlePublish} className="space-y-4">
          <div>
            <label
              htmlFor="ann-title"
              className="block text-xs font-medium text-foreground"
            >
              Title
            </label>
            <input
              id="ann-title"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
            />
          </div>
          <div>
            <label
              htmlFor="ann-audience"
              className="block text-xs font-medium text-foreground"
            >
              Audience
            </label>
            <select
              id="ann-audience"
              value={audience}
              onChange={(e) =>
                setAudience(e.target.value as AnnouncementItem['audience'])
              }
              className="mt-1 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
            >
              <option value="All Institutions">All Institutions</option>
              <option value="Schools Only">Schools Only</option>
              <option value="Colleges Only">Colleges Only</option>
            </select>
          </div>
          <div>
            <label
              htmlFor="ann-body"
              className="block text-xs font-medium text-foreground"
            >
              Message
            </label>
            <textarea
              id="ann-body"
              required
              rows={3}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              className="mt-1 w-full rounded-md border border-border bg-background p-3 text-sm outline-none focus:border-ring"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Publish</Button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
