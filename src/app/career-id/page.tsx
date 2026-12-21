import CareerIdBuilder from '@/components/career-id/CareerIdBuilder';
import { DEFAULT_URL, generateMetadata as buildMetadata } from '@/utils/generateMetaData';
import type { Metadata } from 'next';

export const metadata: Metadata = buildMetadata(
  'Syllabus Career ID | Professional Profile & QR Card',
  'Create your Syllabus Career ID, build your professional profile and share it through a downloadable QR card.',
  `${DEFAULT_URL.replace(/\/$/, '')}/career-id`,
);

export default function CareerIdPage() {
  return <CareerIdBuilder />;
}
