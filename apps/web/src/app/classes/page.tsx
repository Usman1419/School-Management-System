import { DashboardShell } from '@/components/layout/dashboard-shell';
import { ClassesSubjectsView } from '@/features/school-admin/components/classes-subjects-view';

export default function ClassesPage() {
  return (
    <DashboardShell title="Classes and Subjects" breadcrumb="Demo Public School">
      <ClassesSubjectsView />
    </DashboardShell>
  );
}
