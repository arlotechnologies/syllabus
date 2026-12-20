import DashboardShell from '@/components/dashboard/DashboardShell';
import { ROLE_ORDER, isRole } from '@/components/dashboard/roles';
import { notFound } from 'next/navigation';
import { ReactNode } from 'react';

export const generateStaticParams = () => ROLE_ORDER.map((role) => ({ role }));

export default async function RoleLayout({ children, params }: { children: ReactNode; params: Promise<{ role: string }> }) {
  const { role } = await params;
  if (!isRole(role)) {notFound();}
  return <DashboardShell role={role}>{children}</DashboardShell>;
}
