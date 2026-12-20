import AdminDashboard from '@/components/dashboard/AdminDashboard';
import HRDashboard from '@/components/dashboard/HRDashboard';
import PlacementDashboard from '@/components/dashboard/PlacementDashboard';
import RecruiterDashboard from '@/components/dashboard/RecruiterDashboard';
import { isRole } from '@/components/dashboard/roles';
import StudentDashboard from '@/components/dashboard/StudentDashboard';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';

export const metadata: Metadata = { title: 'Dashboard | Syllabus' };

export default async function Page({ params }: { params: Promise<{ role: string }> }) {
  const { role } = await params;
  if (!isRole(role)) {notFound();}
  switch (role) {
    case 'student': return <StudentDashboard />;
    case 'recruiter': return <RecruiterDashboard />;
    case 'placement-officer': return <PlacementDashboard />;
    case 'hr': return <HRDashboard />;
    case 'admin': return <AdminDashboard />;
  }
}
