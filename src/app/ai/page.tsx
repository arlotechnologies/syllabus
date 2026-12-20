import AIWorkspace from '@/features/syllabus-ai/components/AIWorkspace';
import { defaultMetadata } from '@/utils/generateMetaData';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  ...defaultMetadata,
  title: 'Syllabus AI | Intelligence for every ambition',
  description:
    'Your Syllabus AI workspace: study tutor, career advisor, coding assistant, resume reviewer, interview coach, internship finder, hackathon ideation and voice mode.',
};

export default function AIPage() {
  return <AIWorkspace />;
}
