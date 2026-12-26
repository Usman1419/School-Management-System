import { DashboardShell } from '@/components/layout/dashboard-shell';
import { StudentAdmissionView } from '@/features/school-admin/components/students/student-admission-view';

export default function NewStudentPage() {
  return (
    <DashboardShell title="Student Admission" breadcrumb="Students">
      <StudentAdmissionView />
    </DashboardShell>
  );
}
