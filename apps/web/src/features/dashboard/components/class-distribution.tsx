import { CLASS_DISTRIBUTION_MOCK } from '@/features/dashboard/data/dashboard-mock-data';
import { cn } from '@/lib/utils';

export function ClassDistribution() {
  const totalClasses = CLASS_DISTRIBUTION_MOCK.reduce(
    (sum, item) => sum + item.count,
    0,
  );

  return (
    <section
      aria-labelledby="class-distribution-heading"
      className="flex flex-col justify-between rounded-xl border border-border bg-card p-5 shadow-2xs"
    >
      <div>
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3
              id="class-distribution-heading"
              className="text-sm font-semibold text-foreground"
            >
              Class Distribution
            </h3>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Breakdown by current class status
            </p>
          </div>
          <span className="text-xs font-medium text-muted-foreground">
            {totalClasses} total
          </span>
        </div>

        {/* Segmented Progress Bar */}
        <div
          className="mt-6 flex h-3 w-full overflow-hidden rounded-full bg-muted"
          role="img"
          aria-label="Class distribution by status"
        >
          {CLASS_DISTRIBUTION_MOCK.map((segment) => (
            <div
              key={segment.status}
              style={{ width: `${segment.percentage}%` }}
              className={cn('h-full transition-all', segment.barColorClass)}
              title={`${segment.status}: ${segment.count} (${segment.percentage}%)`}
            />
          ))}
        </div>

        {/* Breakdown List */}
        <ul className="mt-6 space-y-3">
          {CLASS_DISTRIBUTION_MOCK.map((segment) => (
            <li
              key={segment.status}
              className="flex items-center justify-between text-sm"
            >
              <div className="flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className={cn('h-2.5 w-2.5 rounded-full', segment.dotColorClass)}
                />
                <span className="font-medium text-foreground">
                  {segment.status}
                </span>
              </div>
              <div className="flex items-center gap-3 text-xs">
                <span className="font-semibold text-foreground">
                  {segment.count}
                </span>
                <span className="w-9 text-right text-muted-foreground">
                  {segment.percentage}%
                </span>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <p className="mt-6 border-t border-border pt-3 text-xs text-muted-foreground">
        Most classes are actively in session for the current academic term.
      </p>
    </section>
  );
}
