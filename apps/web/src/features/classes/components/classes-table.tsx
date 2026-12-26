'use client';

import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Pencil,
  Trash2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import type {
  ClassListItem,
  ClassStatus,
} from '@/features/classes/data/classes-mock-data';
import { cn } from '@/lib/utils';

const STATUS_BADGE_STYLES: Record<ClassStatus, string> = {
  Active: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
  Upcoming: 'bg-zinc-900 text-zinc-50 border-zinc-900',
  Completed: 'bg-secondary text-muted-foreground border-border',
};

interface ClassesTableProps {
  items: ClassListItem[];
  totalItems: number;
  currentPage: number;
  totalPages: number;
  pageSize: number;
  onPageChange: (page: number) => void;
}

export function ClassesTable({
  items,
  totalItems,
  currentPage,
  totalPages,
  pageSize,
  onPageChange,
}: ClassesTableProps) {
  const startItem = (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, totalItems);

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card shadow-2xs">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/30 text-xs font-medium text-muted-foreground">
              <th className="px-4 py-3 font-medium">Class Name</th>
              <th className="px-4 py-3 font-medium">Teacher</th>
              <th className="px-4 py-3 font-medium">Students</th>
              <th className="px-4 py-3 font-medium">Schedule</th>
              <th className="px-4 py-3 font-medium">Start Date</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {items.map((cls) => (
              <tr
                key={cls.id}
                className="transition-colors hover:bg-muted/20"
              >
                <td className="px-4 py-3.5">
                  <div className="font-medium text-foreground">{cls.name}</div>
                  <div className="mt-0.5 font-mono text-xs text-muted-foreground">
                    {cls.code}
                  </div>
                </td>
                <td className="whitespace-nowrap px-4 py-3.5 text-xs text-foreground">
                  {cls.teacher}
                </td>
                <td className="whitespace-nowrap px-4 py-3.5 text-xs">
                  <span className="font-semibold text-foreground">
                    {cls.enrolledCount}
                  </span>
                  <span className="text-muted-foreground">
                    {' '}
                    / {cls.capacity}
                  </span>
                </td>
                <td className="whitespace-nowrap px-4 py-3.5 text-xs text-foreground">
                  {cls.schedule}
                </td>
                <td className="whitespace-nowrap px-4 py-3.5 text-xs text-muted-foreground">
                  {cls.startDate}
                </td>
                <td className="whitespace-nowrap px-4 py-3.5">
                  <span
                    className={cn(
                      'inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium',
                      STATUS_BADGE_STYLES[cls.status],
                    )}
                  >
                    {cls.status}
                  </span>
                </td>
                <td className="whitespace-nowrap px-4 py-3.5 text-right">
                  <div className="inline-flex items-center justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`View ${cls.name}`}
                      title="View details (coming soon)"
                      className="h-8 w-8 text-muted-foreground hover:text-foreground"
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Edit ${cls.name}`}
                      title="Edit class (coming soon)"
                      className="h-8 w-8 text-muted-foreground hover:text-foreground"
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Delete ${cls.name}`}
                      title="Delete class (coming soon)"
                      className="h-8 w-8 text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex flex-col items-center justify-between gap-3 border-t border-border px-4 py-3 text-xs text-muted-foreground sm:flex-row">
        <p>
          Showing <span className="font-medium text-foreground">{startItem}</span>
          –<span className="font-medium text-foreground">{endItem}</span> of{' '}
          <span className="font-medium text-foreground">{totalItems}</span>{' '}
          classes
        </p>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage <= 1}
            className="h-8 px-2.5"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Previous
          </Button>
          <span className="px-1 text-xs font-medium text-foreground">
            Page {currentPage} of {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage >= totalPages}
            className="h-8 px-2.5"
          >
            Next
            <ChevronRight className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
