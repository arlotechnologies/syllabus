import StudentDirectoryClient from '@/components/career-id/StudentDirectoryClient';
import { listPublicStudentProfiles } from '@/lib/server/careerIdStore';
import { DEFAULT_URL, generateMetadata as buildMetadata } from '@/utils/generateMetaData';
import type { Metadata } from 'next';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = buildMetadata(
  'Student Network | Syllabus Career ID Directory',
  'Explore LinkedIn-style student profiles created with Syllabus Career ID — discover verified students, projects, education, and skills passports.',
  `${DEFAULT_URL.replace(/\/$/, '')}/students`,
);

export default async function StudentsDirectoryPage() {
  const profiles = await listPublicStudentProfiles();
  return <StudentDirectoryClient initialProfiles={profiles} />;
}
