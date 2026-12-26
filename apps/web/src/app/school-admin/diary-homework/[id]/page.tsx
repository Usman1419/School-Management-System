import { HomeworkDetailsView } from '@/features/school-admin/components/diary/homework-details-view';

export default async function SchoolAdminDiaryHomeworkDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <HomeworkDetailsView id={id} />;
}
