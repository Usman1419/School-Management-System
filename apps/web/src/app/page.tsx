import { DashboardShell } from '@/components/layout/dashboard-shell';
import { PrincipalDashboardView } from '@/features/school-admin/components/principal-dashboard-view';

export default function DashboardPage() {
  return (
    <DashboardShell title="Dashboard" breadcrumb="Demo Public School">
      <PrincipalDashboardView />
    </DashboardShell>
  );
}
