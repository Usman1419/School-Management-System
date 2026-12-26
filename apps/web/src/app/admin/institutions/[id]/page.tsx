import { Suspense } from 'react';
import { LoadingState } from '@/components/shared/loading-state';
import { InstitutionDetailsView } from '@/features/admin/components/institution-details-view';

export default async function AdminInstitutionDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <Suspense fallback={<LoadingState message="Loading institution details..." />}>
      <InstitutionDetailsView id={id} />
    </Suspense>
  );
}
