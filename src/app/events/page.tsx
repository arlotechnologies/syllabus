import type { Metadata } from 'next';
import EventsHub from '@/components/dashboard/EventsHub';

export const metadata: Metadata = {
  title: 'Syllabus Events — Hackathons, Workshops & Competitions',
  description: 'Discover opportunities. Register for verified hackathons, workshops, webinars, and competitions with digital QR passes and certificates.',
};

export default function EventsPage() {
  return (
    <main className="main-container py-28 md:py-32">
      <EventsHub />
    </main>
  );
}
