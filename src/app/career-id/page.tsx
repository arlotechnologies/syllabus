import CareerIdBuilder from '@/components/career-id/CareerIdBuilder';
import { DEFAULT_URL, generateMetadata as buildMetadata } from '@/utils/generateMetaData';
import type { Metadata } from 'next';

export const metadata: Metadata = buildMetadata(
  'Syllabus Career ID | Student Profile & LinkedIn-Style Portfolio',
  'Create your Syllabus Career ID once, upload your resume for ATS auto-fill, and publish an opt-in LinkedIn-style student profile on the Syllabus Student Network.',
  `${DEFAULT_URL.replace(/\/$/, '')}/career-id`,
);

export default function CareerIdPage() {
  return <CareerIdBuilder />;
}
