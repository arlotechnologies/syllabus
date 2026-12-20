import Clients from '@/components/ai-resume-builder/Clients';
import CTA from '@/components/ai-resume-builder/CTA';
import Faq from '@/components/ai-resume-builder/Faq';
import Hero from '@/components/ai-resume-builder/Hero';
import HowItWorks from '@/components/ai-resume-builder/HowItWorks';
import Services from '@/components/ai-resume-builder/Services';
import Templates from '@/components/ai-resume-builder/Templates';
import ResumeSamplesSection from '@/components/home/ResumeSamplesSection';
import Testimonial from '@/components/shared/testimonial/Testimonial';
import VideoModal from '@/components/shared/VideoModal';
import ModalProvider from '@/context/ModalContext';
import { defaultMetadata } from '@/utils/generateMetaData';
import { Metadata } from 'next';

export const metadata: Metadata = {
  ...defaultMetadata,
  title: 'AI Resume Builder | Syllabus',
  description: 'Build an ATS-ready resume with AI-powered templates, bullet rewriting, and instant scoring.',
};

const AIResumeBuilderPage = () => {
  return (
    <ModalProvider>
      <main className="bg-white">
        <Hero />
        <Clients />
        <Services />
        <Templates />
        <HowItWorks />
        <Testimonial />
        <ResumeSamplesSection />
        <Faq />
        <CTA />
        <VideoModal />
      </main>
    </ModalProvider>
  );
};

export default AIResumeBuilderPage;
