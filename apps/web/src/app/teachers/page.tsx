import { DashboardShell } from '@/components/layout/dashboard-shell';
import { TeachersView } from '@/features/school-admin/components/teachers-view';

export default function TeachersPage() {
  return (
    <DashboardShell title="Teachers and Staff" breadcrumb="People">
      <TeachersView />
    </DashboardShell>
  );
}
