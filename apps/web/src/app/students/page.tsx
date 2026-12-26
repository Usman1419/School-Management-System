import { DashboardShell } from '@/components/layout/dashboard-shell';
import { StudentsView } from '@/features/school-admin/components/students-view';

export default function StudentsPage() {
  return (
    <DashboardShell title="Students and ID Cards" breadcrumb="People">
      <StudentsView />
    </DashboardShell>
  );
}
