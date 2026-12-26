import { DashboardShell } from '@/components/layout/dashboard-shell';
import { HomeworkDetailsView } from '@/features/school-admin/components/diary/homework-details-view';

export default async function DiaryHomeworkDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <DashboardShell title="Homework Details" breadcrumb="Diary & Homework">
      <HomeworkDetailsView id={id} />
    </DashboardShell>
  );
}
