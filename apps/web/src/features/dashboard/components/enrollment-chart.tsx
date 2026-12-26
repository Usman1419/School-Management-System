import { ENROLLMENT_TREND_MOCK } from '@/features/dashboard/data/dashboard-mock-data';

export function EnrollmentChart() {
  const maxStudents = Math.max(
    ...ENROLLMENT_TREND_MOCK.map((point) => point.students),
  );

  return (
    <section
      aria-labelledby="enrollment-chart-heading"
      className="flex flex-col rounded-xl border border-border bg-card p-5 shadow-2xs"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3
            id="enrollment-chart-heading"
            className="text-sm font-semibold text-foreground"
          >
            Student Enrollment Trend
          </h3>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Monthly active enrollments over the last 6 months
          </p>
        </div>
        <span className="rounded-md bg-secondary px-2 py-0.5 text-xs font-medium text-foreground">
          +44.3% 6m
        </span>
      </div>

      {/* CSS Bar Chart */}
      <div className="mt-6 flex h-52 items-end gap-3 border-b border-border pb-3 sm:gap-5">
        {ENROLLMENT_TREND_MOCK.map((point) => {
          const heightPercent = Math.round((point.students / maxStudents) * 100);
          return (
            <div
              key={point.month}
              className="group flex h-full flex-1 flex-col items-center justify-end gap-2"
            >
              <span className="text-[11px] font-medium text-muted-foreground transition-colors group-hover:text-foreground">
                {point.students.toLocaleString()}
              </span>
              <div className="flex h-36 w-full items-end justify-center">
                <div
                  style={{ height: `${heightPercent}%` }}
                  className="w-full max-w-10 rounded-t-md bg-zinc-900/90 transition-colors group-hover:bg-zinc-900"
                  aria-label={`${point.month}: ${point.students} students`}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-2.5 flex items-center gap-3 sm:gap-5">
        {ENROLLMENT_TREND_MOCK.map((point) => (
          <div
            key={point.month}
            className="flex-1 text-center text-xs font-medium text-muted-foreground"
          >
            {point.month}
          </div>
        ))}
      </div>
    </section>
  );
}
