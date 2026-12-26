import { Suspense } from 'react';
import { DashboardShell } from '@/components/layout/dashboard-shell';
import { LoadingState } from '@/components/shared/loading-state';
import { TeacherProfileView } from '@/features/school-admin/components/teachers/teacher-profile-view';

export default async function TeacherProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <DashboardShell title="Employee Profile" breadcrumb="Teachers">
      <Suspense fallback={<LoadingState message="Loading employee profile..." />}>
        <TeacherProfileView id={id} />
      </Suspense>
    </DashboardShell>
  );
}
