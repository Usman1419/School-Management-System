import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { StudentsView } from '@/features/school-admin/components/students-view';
import { SchoolAdminStoreProvider } from '@/features/school-admin/context/school-admin-store';

vi.mock('next/navigation', () => ({
  usePathname: () => '/students',
}));

describe('StudentsView Section Filter', () => {
  it('distinguishes same-named sections across classes and resets incompatible selection on class change', () => {
    render(
      <SchoolAdminStoreProvider>
        <StudentsView />
      </SchoolAdminStoreProvider>,
    );

    const classSelect = screen.getByLabelText('Filter by class');
    const sectionSelect = screen.getByLabelText(
      'Filter by section',
    ) as HTMLSelectElement;

    const allLabels = Array.from(sectionSelect.options).map((o) => o.text);
    expect(allLabels).toEqual([
      'All Sections',
      'Class 10 · Section A',
      'Class 10 · Section B',
      'Class 9 · Section B',
      'Class 8 · Section A',
      'Class 7 · Section A',
    ]);
    expect(new Set(allLabels).size).toBe(allLabels.length);

    fireEvent.change(classSelect, { target: { value: 'cls-10' } });
    const class10Labels = Array.from(sectionSelect.options).map((o) => o.text);
    expect(class10Labels).toEqual(['All Sections', 'Section A', 'Section B']);

    fireEvent.change(sectionSelect, { target: { value: 'sec-10a' } });
    expect(sectionSelect.value).toBe('sec-10a');
    expect(screen.getByText('Ayesha Tariq')).toBeInTheDocument();
    expect(screen.queryByText('Zainab Fatima')).not.toBeInTheDocument();

    fireEvent.change(classSelect, { target: { value: 'cls-9' } });
    expect(sectionSelect.value).toBe('ALL');
    expect(screen.getByText('Zainab Fatima')).toBeInTheDocument();
    expect(screen.queryByText('Ayesha Tariq')).not.toBeInTheDocument();
  });
});
