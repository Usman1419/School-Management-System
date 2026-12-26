import {
  BookOpen,
  GraduationCap,
  Layers,
  TrendingDown,
  TrendingUp,
  Users,
} from 'lucide-react';
import type {
  DashboardKpi,
  KpiIconName,
} from '@/features/dashboard/data/dashboard-mock-data';
import { cn } from '@/lib/utils';

const KPI_ICONS: Record<KpiIconName, typeof Users> = {
  users: Users,
  'graduation-cap': GraduationCap,
  'book-open': BookOpen,
  layers: Layers,
};

interface StatCardProps {
  item: DashboardKpi;
}

export function StatCard({ item }: StatCardProps) {
  const Icon = KPI_ICONS[item.icon];
  const isUp = item.trendDirection === 'up';
  const TrendIcon = isUp ? TrendingUp : TrendingDown;

  return (
    <article className="rounded-xl border border-border bg-card p-5 shadow-2xs transition-shadow hover:shadow-xs">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium text-muted-foreground">
          {item.label}
        </span>
        <div className="flex h-8 w-8 items-center justify-center rounded-md border border-border bg-muted/40 text-muted-foreground">
          <Icon className="h-4 w-4" aria-hidden="true" />
        </div>
      </div>

      <div className="mt-3 flex items-baseline justify-between gap-2">
        <p className="text-2xl font-semibold tracking-tight text-foreground">
          {item.value}
        </p>
      </div>

      <div className="mt-3 flex items-center gap-1.5 text-xs">
        <span
          className={cn(
            'inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-medium',
            isUp
              ? 'bg-emerald-50 text-emerald-700'
              : 'bg-rose-50 text-rose-700',
          )}
        >
          <TrendIcon className="h-3 w-3" aria-hidden="true" />
          {item.trend}
        </span>
        <span className="text-muted-foreground">{item.comparisonLabel}</span>
      </div>
    </article>
  );
}
