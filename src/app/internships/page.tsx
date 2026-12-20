import CareerIdentityStrip from '@/components/dashboard/CareerIdentityStrip';
import InternshipPortal from '@/components/dashboard/InternshipPortal';
import HeroBannerCarousel from '@/components/shared/HeroBannerCarousel';
import { defaultMetadata } from '@/utils/generateMetaData';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  ...defaultMetadata,
  title: 'Internship Portal | Syllabus',
  description: 'Explore live verified campus & remote internships, tailor your resume, and apply in one click with Syllabus Career ID.',
};

export default function InternshipsPage() {
  return (
    <main className="bg-[#F8FAFC] pt-28 pb-20">
      <div className="main-container">
        <HeroBannerCarousel placement="internships" />
        <CareerIdentityStrip />
        <div id="internship-listings">
          <InternshipPortal />
        </div>
      </div>
    </main>
  );
}
