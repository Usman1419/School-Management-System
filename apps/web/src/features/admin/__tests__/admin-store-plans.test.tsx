import { fireEvent, render, renderHook, screen, act } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { SuspendInstitutionDialog } from '@/features/admin/components/institution-action-dialogs';
import { PlanDetailsView } from '@/features/admin/components/plan-details-view';
import {
  AdminStoreProvider,
  useAdminStore,
} from '@/features/admin/context/admin-store-context';

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    back: vi.fn(),
  }),
  useSearchParams: () => new URLSearchParams(),
}));

function Wrapper({ children }: { children: ReactNode }) {
  return <AdminStoreProvider>{children}</AdminStoreProvider>;
}

describe('AdminStoreProvider & Plan/Institution workflows', () => {
  it('resolves existing plan IDs and returns undefined for unknown IDs like plan-01', () => {
    const { result } = renderHook(() => useAdminStore(), { wrapper: Wrapper });

    expect(result.current.getPlanById('plan-starter')?.name).toBe('Starter');
    expect(result.current.getPlanById('plan-growth')?.name).toBe('Growth');
    expect(result.current.getPlanById('plan-01')).toBeUndefined();
    expect(result.current.getPlanById('nonexistent')).toBeUndefined();
  });

  it('renders deliberate Not Found UI in PlanDetailsView for unknown plan-01', () => {
    render(
      <Wrapper>
        <PlanDetailsView id="plan-01" />
      </Wrapper>,
    );

    expect(screen.getByText('Plan not found')).toBeInTheDocument();
    expect(
      screen.getByText(/No subscription plan exists with ID "plan-01"/i),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /Back to Plans/i }),
    ).toHaveAttribute('href', '/admin/plans');
  });

  it('creates unique IDs on duplicatePlan without mutating the original plan', () => {
    const { result } = renderHook(() => useAdminStore(), { wrapper: Wrapper });

    let copyA: ReturnType<typeof result.current.duplicatePlan>;
    let copyB: ReturnType<typeof result.current.duplicatePlan>;

    act(() => {
      copyA = result.current.duplicatePlan('plan-starter', 'Starter Copy A');
      copyB = result.current.duplicatePlan('plan-starter', 'Starter Copy B');
    });

    expect(copyA?.id).toBeTruthy();
    expect(copyB?.id).toBeTruthy();
    expect(copyA?.id).not.toBe('plan-starter');
    expect(copyA?.id).not.toBe(copyB?.id);
    expect(copyA?.status).toBe('Inactive');
    expect(result.current.getPlanById('plan-starter')?.status).toBe('Active');
  });

  it('validates empty/whitespace suspension reasons and trims valid reasons', () => {
    function Harness() {
      const { getInstitutionById } = useAdminStore();
      const inst = getInstitutionById('inst-01') ?? null;
      return (
        <div>
          <span data-testid="inst-status">{inst?.status}</span>
          <span data-testid="inst-reason">{inst?.suspensionReason ?? ''}</span>
          <SuspendInstitutionDialog institution={inst} onClose={vi.fn()} />
        </div>
      );
    }

    render(
      <Wrapper>
        <Harness />
      </Wrapper>,
    );

    const submitBtn = screen.getByRole('button', {
      name: /Confirm Suspension/i,
    });
    const textarea = screen.getByLabelText(/Reason for suspension/i);

    fireEvent.click(submitBtn);
    expect(
      screen.getByText('Suspension reason is required.'),
    ).toBeInTheDocument();
    expect(screen.getByTestId('inst-status')).toHaveTextContent('Active');

    fireEvent.change(textarea, { target: { value: '     ' } });
    fireEvent.click(submitBtn);
    expect(
      screen.getByText('Suspension reason is required.'),
    ).toBeInTheDocument();
    expect(screen.getByTestId('inst-status')).toHaveTextContent('Active');

    fireEvent.change(textarea, {
      target: { value: '   Overdue invoice   ' },
    });
    fireEvent.click(submitBtn);
    expect(screen.getByTestId('inst-status')).toHaveTextContent('Suspended');
    expect(screen.getByTestId('inst-reason')).toHaveTextContent(
      'Overdue invoice',
    );
  });
});
