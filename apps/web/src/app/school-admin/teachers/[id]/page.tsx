import { Suspense } from 'react';
import { LoadingState } from '@/components/shared/loading-state';
import { TeacherProfileView } from '@/features/school-admin/components/teachers/teacher-profile-view';

export default async function SchoolAdminTeacherProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <Suspense fallback={<LoadingState message="Loading employee profile..." />}>
      <TeacherProfileView id={id} />
    </Suspense>
  );
}
