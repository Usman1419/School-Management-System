import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export type BadgeVariant =
  | 'default'
  | 'success'
  | 'warning'
  | 'danger'
  | 'neutral';

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  default: 'border-zinc-900 bg-zinc-900 text-zinc-50',
  success: 'border-emerald-200/80 bg-emerald-50 text-emerald-700',
  warning: 'border-amber-200/80 bg-amber-50 text-amber-800',
  danger: 'border-rose-200/80 bg-rose-50 text-rose-700',
  neutral: 'border-border bg-secondary text-secondary-foreground',
};

interface AdminBadgeProps {
  variant?: BadgeVariant;
  children: ReactNode;
  className?: string;
}

export function AdminBadge({
  variant = 'neutral',
  children,
  className,
}: AdminBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap',
        VARIANT_CLASSES[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}
