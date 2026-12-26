import { DashboardShell } from '@/components/layout/dashboard-shell';
import { SchoolSubscriptionView } from '@/features/school-admin/components/subscription-view';

export default function SubscriptionPage() {
  return (
    <DashboardShell title="Subscription" breadcrumb="System">
      <SchoolSubscriptionView />
    </DashboardShell>
  );
}
