import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { DiaryEntriesTab } from '@/features/school-admin/components/diary/diary-entries-tab';
import { HomeworkListingTab } from '@/features/school-admin/components/diary/homework-listing-tab';
import { SchoolAdminStoreProvider } from '@/features/school-admin/context/school-admin-store';

vi.mock('next/navigation', () => ({
  usePathname: () => '/diary',
}));

describe('Diary & Homework Teacher Filters', () => {
  it('includes Hina Javed (On Leave) without duplicates and filters Homework records accurately', () => {
    render(
      <SchoolAdminStoreProvider>
        <HomeworkListingTab onEdit={vi.fn()} />
      </SchoolAdminStoreProvider>,
    );

    const teacherSelect = screen.getByLabelText(
      'Filter homework by teacher',
    ) as HTMLSelectElement;
    const labels = Array.from(teacherSelect.options).map((o) => o.text);

    expect(labels).toEqual([
      'All Teachers',
      'Hina Javed',
      'Sadia Qureshi',
      'Usman Farooq',
    ]);
    expect(new Set(labels).size).toBe(labels.length);

    fireEvent.change(teacherSelect, { target: { value: 'Hina Javed' } });
    expect(
      screen.getByText('Comprehension & Grammar Practice'),
    ).toBeInTheDocument();
    expect(
      screen.queryByText('Quadratic Equations Exercise 4.2'),
    ).not.toBeInTheDocument();
  });

  it('includes Hina Javed without duplicates and filters Daily Diary entries accurately', () => {
    render(
      <SchoolAdminStoreProvider>
        <DiaryEntriesTab />
      </SchoolAdminStoreProvider>,
    );

    const teacherSelect = screen.getByLabelText(
      'Filter diary by teacher',
    ) as HTMLSelectElement;
    const labels = Array.from(teacherSelect.options).map((o) => o.text);

    expect(labels).toEqual([
      'All Teachers',
      'Hina Javed',
      'Sadia Qureshi',
      'Usman Farooq',
    ]);

    fireEvent.change(teacherSelect, { target: { value: 'Hina Javed' } });
    expect(
      screen.getByText(/Active and Passive Voice \(Past Tense\)/),
    ).toBeInTheDocument();
    expect(
      screen.queryByText(/Completing the Square/),
    ).not.toBeInTheDocument();
  });
});
