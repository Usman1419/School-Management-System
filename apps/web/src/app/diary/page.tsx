import { DashboardShell } from '@/components/layout/dashboard-shell';
import { DiaryHomeworkView } from '@/features/school-admin/components/diary-homework-view';

export default function DiaryPage() {
  return (
    <DashboardShell title="Diary and Homework" breadcrumb="Every Day">
      <DiaryHomeworkView />
    </DashboardShell>
  );
}
