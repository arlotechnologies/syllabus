import type { Metadata } from 'next';
import PublicJobBoard from './PublicJobBoard';

export const metadata: Metadata = {
  title: 'Find Jobs | Syllabus',
  description: 'Search current job openings from employer boards and public recruitment feeds.',
};

export default function JobsPage() {
  return <PublicJobBoard />;
}
