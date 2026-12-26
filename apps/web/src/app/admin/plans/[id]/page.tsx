import { Suspense } from 'react';
import { LoadingState } from '@/components/shared/loading-state';
import { PlanDetailsView } from '@/features/admin/components/plan-details-view';

export default async function AdminPlanDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <Suspense fallback={<LoadingState message="Loading plan details..." />}>
      <PlanDetailsView id={id} />
    </Suspense>
  );
}
