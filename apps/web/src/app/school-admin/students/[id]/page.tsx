import { Suspense } from 'react';
import { LoadingState } from '@/components/shared/loading-state';
import { StudentProfileView } from '@/features/school-admin/components/students/student-profile-view';

export default async function SchoolAdminStudentProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <Suspense fallback={<LoadingState message="Loading student profile..." />}>
      <StudentProfileView id={id} />
    </Suspense>
  );
}
