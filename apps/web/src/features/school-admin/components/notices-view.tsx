'use client';

import { BellRing, Plus } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { AdminBadge } from '@/components/admin/ui/badge';
import { ModalDialog } from '@/components/admin/ui/modal-dialog';
import { AdminPageHeader } from '@/components/admin/ui/page-header';
import { Button } from '@/components/ui/button';
import { useSchoolAdminStore } from '@/features/school-admin/context/school-admin-store';
import type { SchoolNotice } from '@/features/school-admin/data/school-admin-mock-data';

export function NoticesView() {
  const { notices, addNotice, toggleNoticeStatus } = useSchoolAdminStore();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [audience, setAudience] = useState<SchoolNotice['audience']>('All');

  function handleCreate(e: FormEvent) {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;
    addNotice({
      title: title.trim(),
      body: body.trim(),
      audience,
      status: 'Published',
    });
    toast.success('School notice published.');
    setTitle('');
    setBody('');
    setOpen(false);
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Every Day"
        title="Notices"
        description="Create, publish, and manage official school circulars and notices."
        actions={
          <Button onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" />
            Create Notice
          </Button>
        }
      />

      <div className="space-y-4">
        {notices.map((not) => (
          <article
            key={not.id}
            className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-card p-5 shadow-2xs sm:flex-row sm:items-start"
          >
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                <BellRing className="h-4 w-4" />
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-semibold text-foreground">
                    {not.title}
                  </h3>
                  <AdminBadge
                    variant={
                      not.status === 'Published' ? 'success' : 'neutral'
                    }
                  >
                    {not.status}
                  </AdminBadge>
                </div>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Audience: {not.audience} · {not.publishedAt}
                </p>
                <p className="mt-2 text-xs text-foreground">{not.body}</p>
              </div>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                toggleNoticeStatus(not.id);
                toast.success(
                  `Notice ${
                    not.status === 'Published' ? 'moved to Draft' : 'published'
                  }.`,
                );
              }}
            >
              {not.status === 'Published' ? 'Unpublish' : 'Publish'}
            </Button>
          </article>
        ))}
      </div>

      <ModalDialog
        open={open}
        onClose={() => setOpen(false)}
        title="Create School Notice"
        description="Publish a circular to students, parents, or teachers."
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-foreground">
              Notice Title *
            </label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-foreground">
              Audience
            </label>
            <select
              value={audience}
              onChange={(e) =>
                setAudience(e.target.value as SchoolNotice['audience'])
              }
              className="mt-1 h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
            >
              <option value="All">All</option>
              <option value="Students & Parents">Students &amp; Parents</option>
              <option value="Teachers & Staff">Teachers &amp; Staff</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-foreground">
              Message *
            </label>
            <textarea
              required
              rows={3}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              className="mt-1 w-full rounded-md border border-border bg-background p-3 text-sm outline-none focus:border-ring"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Publish Notice</Button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
