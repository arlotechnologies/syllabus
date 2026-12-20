import AdminPages from '@/components/dashboard/AdminPages';
import HRPages from '@/components/dashboard/HRPages';
import { isBuilt } from '@/components/dashboard/pageSlugs';
import PlacementPages from '@/components/dashboard/PlacementPages';
import RecruiterPages from '@/components/dashboard/RecruiterPages';
import { ROLES, isRole } from '@/components/dashboard/roles';
import CareerIdBuilder from '@/components/career-id/CareerIdBuilder';
import { ProfilePage, SettingsPage } from '@/components/dashboard/ProfileSettings';
import StudentCourses from '@/components/dashboard/StudentCourses';
import StudentFeature from '@/components/dashboard/StudentFeatures';
import StudentJobs from '@/components/dashboard/StudentJobs';
import StudentPractice from '@/components/dashboard/StudentPractice';
import { Btn, Card, PageHeader } from '@/components/dashboard/ui';
import { Hammer } from 'lucide-react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

const STUDENT_PRACTICE = ['practice', 'hiring-simulator', 'mock-test', 'interview-prep', 'mock-interview', 'daily-challenge'];

export async function generateMetadata({ params }: { params: Promise<{ role: string; page: string }> }): Promise<Metadata> {
  const { role, page } = await params;
  if (!isRole(role)) {return { title: 'Dashboard | Syllabus' };}
  const item = ROLES[role].nav.flatMap((g) => g.items).find((i) => i.slug === page);
  return { title: `${item?.label ?? 'Dashboard'} | Syllabus` };
}

export default async function ModulePage({ params }: { params: Promise<{ role: string; page: string }> }) {
  const { role, page } = await params;
  if (!isRole(role)) {notFound();}
  const item = ROLES[role].nav.flatMap((g) => g.items).find((i) => i.slug === page);
  if (!item) {notFound();}

  if (isBuilt(role, page)) {
    if (page === 'profile') {
      return role === 'student' ? <CareerIdBuilder embedded /> : <ProfilePage role={role} />;
    }
    if (page === 'settings') {return <SettingsPage role={role} />;}
    if (role === 'student') {
      if (page === 'courses') {return <StudentCourses />;}
      if (page === 'jobs' || page === 'applications') {return <StudentJobs slug={page} />;}
      if (STUDENT_PRACTICE.includes(page)) {return <StudentPractice slug={page} />;}
      return <StudentFeature slug={page} />;
    }
    if (role === 'recruiter') {return <RecruiterPages slug={page} />;}
    if (role === 'placement-officer') {return <PlacementPages slug={page} />;}
    if (role === 'hr') {return <HRPages slug={page} />;}
    if (role === 'admin') {return <AdminPages slug={page} />;}
  }

  return (
    <div className="space-y-6">
      <PageHeader title={item.label} sub={`${ROLES[role].label} module. The layout slot is ready for the full Syllabus ${item.label.toLowerCase()} screen.`} />
      <Card className="flex flex-col items-center gap-4 py-16 text-center">
        <span className="bg-primary-100 text-primary-700 flex size-14 items-center justify-center rounded-2xl"><Hammer className="size-6" /></span>
        <h3 className="text-heading-6 text-secondary font-medium">{item.label} is being ported</h3>
        <p className="max-w-[420px]">This screen exists in the Syllabus app and will be rebuilt here in the same style.</p>
        <Btn href={`/dashboard/${role}`}>Back to dashboard</Btn>
      </Card>
    </div>
  );
}
