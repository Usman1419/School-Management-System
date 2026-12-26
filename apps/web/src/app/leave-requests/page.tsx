import { DashboardShell } from '@/components/layout/dashboard-shell';
import { LeaveRequestsView } from '@/features/school-admin/components/leave-requests-view';

export default function LeaveRequestsPage() {
  return (
    <DashboardShell title="Leave Requests" breadcrumb="Every Day">
      <LeaveRequestsView />
    </DashboardShell>
  );
}
