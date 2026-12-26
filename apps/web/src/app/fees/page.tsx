import { DashboardShell } from '@/components/layout/dashboard-shell';
import { FeesView } from '@/features/school-admin/components/fees-view';

export default function FeesPage() {
  return (
    <DashboardShell title="Fees" breadcrumb="Studies and Fees">
      <FeesView />
    </DashboardShell>
  );
}
