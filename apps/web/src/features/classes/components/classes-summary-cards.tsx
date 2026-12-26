import { BookOpen, CalendarClock, CheckCircle2 } from 'lucide-react';
import type { ClassListItem } from '@/features/classes/data/classes-mock-data';

interface ClassesSummaryCardsProps {
  classes: ClassListItem[];
}

export function ClassesSummaryCards({ classes }: ClassesSummaryCardsProps) {
  const totalCount = classes.length;
  const activeCount = classes.filter((item) => item.status === 'Active').length;
  const upcomingCount = classes.filter(
    (item) => item.status === 'Upcoming',
  ).length;

  const cards = [
    {
      label: 'Total Classes',
      value: totalCount,
      hint: 'Across all grade levels',
      icon: BookOpen,
    },
    {
      label: 'Active Classes',
      value: activeCount,
      hint: 'Currently in session',
      icon: CheckCircle2,
    },
    {
      label: 'Upcoming Classes',
      value: upcomingCount,
      hint: 'Scheduled to start',
      icon: CalendarClock,
    },
  ];

  return (
    <section aria-label="Classes summary">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <article
              key={card.label}
              className="rounded-xl border border-border bg-card p-4 shadow-2xs"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-muted-foreground">
                  {card.label}
                </span>
                <div className="flex h-7 w-7 items-center justify-center rounded-md border border-border bg-muted/40 text-muted-foreground">
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                </div>
              </div>
              <p className="mt-2 text-2xl font-semibold tracking-tight text-foreground">
                {card.value}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">{card.hint}</p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
