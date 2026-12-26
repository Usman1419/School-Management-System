import { DashboardShell } from '@/components/layout/dashboard-shell';
import { ParentsView } from '@/features/school-admin/components/parents-view';

export default function ParentsPage() {
  return (
    <DashboardShell title="Parents App" breadcrumb="People">
      <ParentsView />
    </DashboardShell>
  );
}
