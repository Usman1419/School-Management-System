import { DashboardShell } from '@/components/layout/dashboard-shell';
import { GateAttendanceView } from '@/features/school-admin/components/gate-attendance-view';

export default function GateAttendancePage() {
  return (
    <DashboardShell title="Gate Attendance" breadcrumb="Every Day">
      <GateAttendanceView />
    </DashboardShell>
  );
}
