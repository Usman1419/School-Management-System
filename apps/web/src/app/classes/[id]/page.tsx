import { DashboardShell } from '@/components/layout/dashboard-shell';
import { ClassDetailsView } from '@/features/school-admin/components/classes/class-details-view';

export default async function ClassDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <DashboardShell title="Class Details" breadcrumb="Classes">
      <ClassDetailsView id={id} />
    </DashboardShell>
  );
}
