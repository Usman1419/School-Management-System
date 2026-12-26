import { DashboardShell } from '@/components/layout/dashboard-shell';
import { ExamsView } from '@/features/school-admin/components/exams-view';

export default function ExamsPage() {
  return (
    <DashboardShell title="Exams and Results" breadcrumb="Studies and Fees">
      <ExamsView />
    </DashboardShell>
  );
}
