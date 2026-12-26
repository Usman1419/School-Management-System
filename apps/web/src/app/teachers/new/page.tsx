import { DashboardShell } from '@/components/layout/dashboard-shell';
import { NewTeacherView } from '@/features/school-admin/components/teachers/new-teacher-view';

export default function NewTeacherPage() {
  return (
    <DashboardShell title="Add Teacher / Staff" breadcrumb="Teachers">
      <NewTeacherView />
    </DashboardShell>
  );
}
