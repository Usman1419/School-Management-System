import { Suspense } from 'react';
import { DashboardShell } from '@/components/layout/dashboard-shell';
import { LoadingState } from '@/components/shared/loading-state';
import { StudentProfileView } from '@/features/school-admin/components/students/student-profile-view';

export default async function StudentProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <DashboardShell title="Student Profile" breadcrumb="Students">
      <Suspense fallback={<LoadingState message="Loading student profile..." />}>
        <StudentProfileView id={id} />
      </Suspense>
    </DashboardShell>
  );
}
