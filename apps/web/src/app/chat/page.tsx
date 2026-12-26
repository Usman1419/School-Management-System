import { DashboardShell } from '@/components/layout/dashboard-shell';
import { ChatView } from '@/features/school-admin/components/chat-view';

export default function ChatPage() {
  return (
    <DashboardShell title="Chat" breadcrumb="Main">
      <ChatView />
    </DashboardShell>
  );
}
