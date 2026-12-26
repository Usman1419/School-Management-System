'use client';

import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { AdminPageHeader } from '@/components/admin/ui/page-header';
import { Button } from '@/components/ui/button';
import { useAdminStore } from '@/features/admin/context/admin-store-context';
import { PlanForm } from './plan-form';

export function NewPlanView() {
  const router = useRouter();
  const { platformCurrency, isPlanNameTaken, createPlan } = useAdminStore();

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Plans"
        title="Create Plan"
        description="Define pricing, capacity limits, and LMS feature entitlements for Schools and Colleges."
        actions={
          <Link href="/admin/plans">
            <Button variant="outline">
              <ArrowLeft className="h-4 w-4" />
              Back to Plans
            </Button>
          </Link>
        }
      />

      <div className="max-w-4xl">
        <PlanForm
          currency={platformCurrency}
          isPlanNameTaken={isPlanNameTaken}
          submitLabel="Create Plan"
          onCancel={() => router.push('/admin/plans')}
          onSubmitPlan={(input) => {
            const created = createPlan(input);
            toast.success(`Plan "${created.name}" created.`);
            router.push(`/admin/plans/${created.id}`);
          }}
        />
      </div>
    </div>
  );
}
