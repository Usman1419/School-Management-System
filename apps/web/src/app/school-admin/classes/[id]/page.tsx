import { ClassDetailsView } from '@/features/school-admin/components/classes/class-details-view';

export default async function SchoolAdminClassDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ClassDetailsView id={id} />;
}
