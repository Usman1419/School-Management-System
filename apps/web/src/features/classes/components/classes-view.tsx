'use client';

import { BookOpen, Plus } from 'lucide-react';
import { useMemo, useState } from 'react';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { CLASSES_MOCK_DATA } from '@/features/classes/data/classes-mock-data';
import {
  ClassesFilters,
  type SortOptionValue,
  type StatusFilterValue,
} from './classes-filters';
import { ClassesSummaryCards } from './classes-summary-cards';
import { ClassesTable } from './classes-table';

const PAGE_SIZE = 5;

export function ClassesView() {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilterValue>('ALL');
  const [teacherFilter, setTeacherFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState<SortOptionValue>('newest');
  const [currentPage, setCurrentPage] = useState(1);

  const teachers = useMemo(() => {
    const unique = new Set(CLASSES_MOCK_DATA.map((item) => item.teacher));
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  }, []);

  const filteredClasses = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = CLASSES_MOCK_DATA.filter((item) => {
      const matchesSearch =
        query === '' ||
        item.name.toLowerCase().includes(query) ||
        item.code.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === 'ALL' || item.status === statusFilter;

      const matchesTeacher =
        teacherFilter === 'ALL' || item.teacher === teacherFilter;

      return matchesSearch && matchesStatus && matchesTeacher;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'name-asc') {
        return a.name.localeCompare(b.name);
      }
      if (sortBy === 'name-desc') {
        return b.name.localeCompare(a.name);
      }
      return b.startDate.localeCompare(a.startDate);
    });
  }, [searchQuery, statusFilter, teacherFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredClasses.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedClasses = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredClasses.slice(start, start + PAGE_SIZE);
  }, [filteredClasses, safePage]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    statusFilter !== 'ALL' ||
    teacherFilter !== 'ALL' ||
    sortBy !== 'newest';

  function handleClearFilters() {
    setSearchQuery('');
    setStatusFilter('ALL');
    setTeacherFilter('ALL');
    setSortBy('newest');
    setCurrentPage(1);
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
            Classes
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage and view all classes in your organization.
          </p>
        </div>

        <Button type="button" title="Add class form will be implemented in Step 7">
          <Plus className="h-4 w-4" />
          Add Class
        </Button>
      </div>

      {/* Summary Cards */}
      <ClassesSummaryCards classes={CLASSES_MOCK_DATA} />

      {/* Search & Filters */}
      <ClassesFilters
        searchQuery={searchQuery}
        onSearchChange={(value) => {
          setSearchQuery(value);
          setCurrentPage(1);
        }}
        statusFilter={statusFilter}
        onStatusChange={(value) => {
          setStatusFilter(value);
          setCurrentPage(1);
        }}
        teacherFilter={teacherFilter}
        onTeacherChange={(value) => {
          setTeacherFilter(value);
          setCurrentPage(1);
        }}
        teachers={teachers}
        sortBy={sortBy}
        onSortChange={(value) => {
          setSortBy(value);
          setCurrentPage(1);
        }}
        hasActiveFilters={hasActiveFilters}
        onClearFilters={handleClearFilters}
      />

      {/* Table or Empty State */}
      {paginatedClasses.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No classes match your filters"
          description="Try adjusting your search query, status, or teacher filter."
          action={
            hasActiveFilters ? (
              <Button variant="outline" size="sm" onClick={handleClearFilters}>
                Clear filters
              </Button>
            ) : undefined
          }
        />
      ) : (
        <ClassesTable
          items={paginatedClasses}
          totalItems={filteredClasses.length}
          currentPage={safePage}
          totalPages={totalPages}
          pageSize={PAGE_SIZE}
          onPageChange={setCurrentPage}
        />
      )}
    </div>
  );
}
