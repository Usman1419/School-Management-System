import { Calendar } from 'lucide-react';
import { UPCOMING_CLASSES_MOCK } from '@/features/dashboard/data/dashboard-mock-data';
import { cn } from '@/lib/utils';

export function UpcomingClasses() {
  return (
    <section
      aria-labelledby="upcoming-classes-heading"
      className="rounded-xl border border-border bg-card p-5 shadow-2xs"
    >
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3
            id="upcoming-classes-heading"
            className="text-sm font-semibold text-foreground"
          >
            Upcoming Classes
          </h3>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Next scheduled sessions across your academy
          </p>
        </div>
        <Calendar className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-border text-xs font-medium text-muted-foreground">
              <th className="pb-2.5 pr-3 font-medium">Class</th>
              <th className="pb-2.5 pr-3 font-medium">Teacher</th>
              <th className="pb-2.5 pr-3 font-medium">Date &amp; Time</th>
              <th className="pb-2.5 text-right font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {UPCOMING_CLASSES_MOCK.map((cls) => (
              <tr key={cls.id} className="group">
                <td className="py-3 pr-3 font-medium text-foreground">
                  {cls.className}
                </td>
                <td className="py-3 pr-3 text-xs text-muted-foreground">
                  {cls.teacher}
                </td>
                <td className="whitespace-nowrap py-3 pr-3 text-xs text-muted-foreground">
                  {cls.dateTime}
                </td>
                <td className="py-3 text-right">
                  <span
                    className={cn(
                      'inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-medium',
                      cls.status === 'Starting Soon'
                        ? 'bg-zinc-900 text-zinc-50'
                        : 'border border-border bg-secondary text-secondary-foreground',
                    )}
                  >
                    {cls.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
