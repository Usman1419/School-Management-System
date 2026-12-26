import { DashboardShell } from '@/components/layout/dashboard-shell';
import { AttendanceRegisterView } from '@/features/school-admin/components/attendance-register-view';

export default function AttendancePage() {
  return (
    <DashboardShell title="Attendance Register" breadcrumb="Every Day">
      <AttendanceRegisterView />
    </DashboardShell>
  );
}
