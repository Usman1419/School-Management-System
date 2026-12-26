import {
  BookPlus,
  CalendarClock,
  CheckCircle2,
  UserPlus,
} from 'lucide-react';
import {
  RECENT_ACTIVITIES_MOCK,
  type ActivityIconName,
} from '@/features/dashboard/data/dashboard-mock-data';

const ACTIVITY_ICONS: Record<ActivityIconName, typeof UserPlus> = {
  'user-plus': UserPlus,
  'book-plus': BookPlus,
  'check-circle': CheckCircle2,
  'calendar-clock': CalendarClock,
};

export function RecentActivity() {
  return (
    <section
      aria-labelledby="recent-activity-heading"
      className="rounded-xl border border-border bg-card p-5 shadow-2xs"
    >
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3
            id="recent-activity-heading"
            className="text-sm font-semibold text-foreground"
          >
            Recent Activity
          </h3>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Latest class and enrollment events
          </p>
        </div>
      </div>

      <ul className="mt-4 divide-y divide-border">
        {RECENT_ACTIVITIES_MOCK.map((activity) => {
          const Icon = ACTIVITY_ICONS[activity.icon];
          return (
            <li
              key={activity.id}
              className="flex items-start gap-3 py-3 first:pt-0 last:pb-0"
            >
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-border bg-muted/40 text-muted-foreground">
                <Icon className="h-4 w-4" aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                  <p className="text-sm font-medium text-foreground">
                    {activity.title}
                  </p>
                  <time className="text-xs text-muted-foreground">
                    {activity.timestamp}
                  </time>
                </div>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {activity.description}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
