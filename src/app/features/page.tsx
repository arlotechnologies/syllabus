import Feature from '@/components/features/Feature';
import Features from '@/components/features/Features';
import WhyChooseUs from '@/components/features/WhyChooseUs';
import CTAV1 from '@/components/shared/cta/CTAV1';
import ReviewsV2 from '@/components/shared/reviews/ReviewsV2';
import { defaultMetadata } from '@/utils/generateMetaData';
import { Metadata } from 'next';

export const metadata: Metadata = {
  ...defaultMetadata,
  title: 'Features | Syllabus',
};

const page = () => {
  return (
    <main className="bg-background-3 dark:bg-background-7">
      <Features />
      <Feature />
      <WhyChooseUs />
      <ReviewsV2 />
      <CTAV1
        className="dark:bg-background-6 bg-white"
        badgeClass="hidden"
        ctaHeading="Run every campus placement workflow in"
        spanText="one place"
        description="Launch your campus workspace with ATS scoring, 35+ language compiler, Syllabus AI, and live placement drives."
        ctaBtnText="Get started"
      />
    </main>
  );
};

export default page;
