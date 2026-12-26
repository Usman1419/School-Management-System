import { DashboardShell } from '@/components/layout/dashboard-shell';
import { SentMessagesView } from '@/features/school-admin/components/sent-messages-view';

export default function MessagesPage() {
  return (
    <DashboardShell title="Sent Messages" breadcrumb="System">
      <SentMessagesView />
    </DashboardShell>
  );
}
