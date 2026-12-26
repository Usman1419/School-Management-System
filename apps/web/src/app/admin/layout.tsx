import type { ReactNode } from 'react';
import { AdminShell } from '@/components/admin/admin-shell';
import { AdminStoreProvider } from '@/features/admin/context/admin-store-context';

export default function SuperAdminLayout({ children }: { children: ReactNode }) {
  return (
    <AdminStoreProvider>
      <AdminShell title="Super Admin">{children}</AdminShell>
    </AdminStoreProvider>
  );
}
