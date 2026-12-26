'use client';

import { RotateCcw, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { ClassStatus } from '@/features/classes/data/classes-mock-data';

export type StatusFilterValue = 'ALL' | ClassStatus;
export type SortOptionValue = 'newest' | 'name-asc' | 'name-desc';

interface ClassesFiltersProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  statusFilter: StatusFilterValue;
  onStatusChange: (value: StatusFilterValue) => void;
  teacherFilter: string;
  onTeacherChange: (value: string) => void;
  teachers: string[];
  sortBy: SortOptionValue;
  onSortChange: (value: SortOptionValue) => void;
  hasActiveFilters: boolean;
  onClearFilters: () => void;
}

export function ClassesFilters({
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusChange,
  teacherFilter,
  onTeacherChange,
  teachers,
  sortBy,
  onSortChange,
  hasActiveFilters,
  onClearFilters,
}: ClassesFiltersProps) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 shadow-2xs lg:flex-row lg:items-center lg:justify-between">
      {/* Search */}
      <div className="relative w-full lg:max-w-xs">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
        />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search classes by name..."
          aria-label="Search classes by name"
          className="h-9 w-full rounded-md border border-border bg-background pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none"
        />
      </div>

      {/* Filters & Sort */}
      <div className="flex flex-wrap items-center gap-2.5">
        <select
          value={statusFilter}
          onChange={(e) => onStatusChange(e.target.value as StatusFilterValue)}
          aria-label="Filter by status"
          className="h-9 rounded-md border border-border bg-background px-3 text-sm text-foreground focus:border-ring focus:outline-none"
        >
          <option value="ALL">All Statuses</option>
          <option value="Active">Active</option>
          <option value="Upcoming">Upcoming</option>
          <option value="Completed">Completed</option>
        </select>

        <select
          value={teacherFilter}
          onChange={(e) => onTeacherChange(e.target.value)}
          aria-label="Filter by teacher"
          className="h-9 rounded-md border border-border bg-background px-3 text-sm text-foreground focus:border-ring focus:outline-none"
        >
          <option value="ALL">All Teachers</option>
          {teachers.map((teacher) => (
            <option key={teacher} value={teacher}>
              {teacher}
            </option>
          ))}
        </select>

        <select
          value={sortBy}
          onChange={(e) => onSortChange(e.target.value as SortOptionValue)}
          aria-label="Sort classes"
          className="h-9 rounded-md border border-border bg-background px-3 text-sm text-foreground focus:border-ring focus:outline-none"
        >
          <option value="newest">Newest first</option>
          <option value="name-asc">Name (A–Z)</option>
          <option value="name-desc">Name (Z–A)</option>
        </select>

        <Button
          variant="outline"
          size="sm"
          onClick={onClearFilters}
          disabled={!hasActiveFilters}
          className="h-9"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Clear filters
        </Button>
      </div>
    </div>
  );
}
