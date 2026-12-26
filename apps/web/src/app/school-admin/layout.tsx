import type { ReactNode } from 'react';
import { SchoolAdminShell } from '@/components/school-admin/school-admin-shell';

export default function SchoolAdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  return <SchoolAdminShell>{children}</SchoolAdminShell>;
}
