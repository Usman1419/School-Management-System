import { DashboardShell } from '@/components/layout/dashboard-shell';
import { SchoolSetupView } from '@/features/school-admin/components/school-setup-view';

export default function SchoolSetupPage() {
  return (
    <DashboardShell title="School Setup" breadcrumb="System">
      <SchoolSetupView />
    </DashboardShell>
  );
}
