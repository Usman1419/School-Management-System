import { DASHBOARD_KPI_MOCK } from '@/features/dashboard/data/dashboard-mock-data';
import { StatCard } from './stat-card';

export function StatsGrid() {
  return (
    <section aria-label="Key platform metrics">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {DASHBOARD_KPI_MOCK.map((kpi) => (
          <StatCard key={kpi.id} item={kpi} />
        ))}
      </div>
    </section>
  );
}
