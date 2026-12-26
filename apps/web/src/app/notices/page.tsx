import { DashboardShell } from '@/components/layout/dashboard-shell';
import { NoticesView } from '@/features/school-admin/components/notices-view';

export default function NoticesPage() {
  return (
    <DashboardShell title="Notices" breadcrumb="Every Day">
      <NoticesView />
    </DashboardShell>
  );
}
