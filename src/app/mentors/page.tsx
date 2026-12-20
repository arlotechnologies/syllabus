import type { Metadata } from 'next';
import MentorshipMarketplace from '@/components/dashboard/MentorshipMarketplace';

export const metadata: Metadata = {
  title: 'Syllabus Mentorship — Verified Industry Experts',
  description: 'Learn from experience. Book 1:1 free and paid mentorship sessions with Syllabus Verified professionals across tech, core engineering, and business.',
};

export default function MentorsPage() {
  return (
    <main className="main-container py-28 md:py-32">
      <MentorshipMarketplace />
    </main>
  );
}
