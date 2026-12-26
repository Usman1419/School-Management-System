'use client';

import { Search, Send } from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import { AdminPageHeader } from '@/components/admin/ui/page-header';
import { Button } from '@/components/ui/button';
import { useSchoolAdminStore } from '@/features/school-admin/context/school-admin-store';
import { cn } from '@/lib/utils';

export function ChatView() {
  const { chatThreads, sendChatMessage, markThreadRead } =
    useSchoolAdminStore();
  const [selectedId, setSelectedId] = useState(chatThreads[0]?.id ?? '');
  const [search, setSearch] = useState('');
  const [draft, setDraft] = useState('');

  const filteredThreads = useMemo(() => {
    const q = search.trim().toLowerCase();
    return chatThreads.filter(
      (t) =>
        q === '' ||
        t.participantName.toLowerCase().includes(q) ||
        t.participantRole.toLowerCase().includes(q),
    );
  }, [chatThreads, search]);

  const activeThread =
    chatThreads.find((t) => t.id === selectedId) ?? chatThreads[0];

  function handleSelect(id: string) {
    setSelectedId(id);
    markThreadRead(id);
  }

  function handleSend(e: FormEvent) {
    e.preventDefault();
    if (!activeThread || !draft.trim()) return;
    sendChatMessage(activeThread.id, draft.trim());
    setDraft('');
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Communication"
        title="Chat"
        description="Direct mock messaging with teachers, staff, and parents."
      />

      <div className="grid min-h-[480px] grid-cols-1 overflow-hidden rounded-xl border border-border bg-card shadow-2xs md:grid-cols-[280px_1fr]">
        {/* Threads List */}
        <div className="border-b border-border md:border-b-0 md:border-r">
          <div className="border-b border-border p-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search contacts..."
                aria-label="Search contacts"
                className="h-8 w-full rounded-md border border-border bg-background pl-8 pr-2.5 text-xs outline-none focus:border-ring"
              />
            </div>
          </div>

          <ul className="divide-y divide-border">
            {filteredThreads.map((t) => (
              <li key={t.id}>
                <button
                  type="button"
                  onClick={() => handleSelect(t.id)}
                  className={cn(
                    'flex w-full items-start justify-between gap-2 p-3 text-left transition-colors hover:bg-muted/30',
                    activeThread?.id === t.id && 'bg-muted/50',
                  )}
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-foreground">
                      {t.participantName}
                    </p>
                    <p className="truncate text-[11px] text-muted-foreground">
                      {t.participantRole}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span className="text-[10px] text-muted-foreground">
                      {t.lastMessageTime}
                    </span>
                    {t.unread > 0 ? (
                      <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground">
                        {t.unread}
                      </span>
                    ) : null}
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Active Conversation */}
        {activeThread ? (
          <div className="flex flex-col">
            <div className="border-b border-border px-4 py-3">
              <p className="text-sm font-semibold text-foreground">
                {activeThread.participantName}
              </p>
              <p className="text-xs text-muted-foreground">
                {activeThread.participantRole}
              </p>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto p-4">
              {activeThread.messages.map((msg) => (
                <div
                  key={msg.id}
                  className={cn(
                    'flex flex-col max-w-[78%] rounded-xl px-3.5 py-2.5 text-xs',
                    msg.sender === 'Principal'
                      ? 'ml-auto bg-primary text-primary-foreground'
                      : 'bg-muted text-foreground',
                  )}
                >
                  <p>{msg.text}</p>
                  <span
                    className={cn(
                      'mt-1 text-[10px]',
                      msg.sender === 'Principal'
                        ? 'text-primary-foreground/70'
                        : 'text-muted-foreground',
                    )}
                  >
                    {msg.time}
                  </span>
                </div>
              ))}
            </div>

            <form
              onSubmit={handleSend}
              className="flex items-center gap-2 border-t border-border p-3"
            >
              <input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Write a message..."
                aria-label="Write a message"
                className="h-9 flex-1 rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-ring"
              />
              <Button type="submit" size="sm" disabled={!draft.trim()}>
                <Send className="h-3.5 w-3.5" />
                Send
              </Button>
            </form>
          </div>
        ) : null}
      </div>
    </div>
  );
}
