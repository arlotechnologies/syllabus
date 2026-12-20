import ProcessOperation from '@/components/process/ProcessOperation';
import ProcessStep from '@/components/process/ProcessStep';
import CTAV1 from '@/components/shared/cta/CTAV1';
import { defaultMetadata } from '@/utils/generateMetaData';
import { Metadata } from 'next';

export const metadata: Metadata = {
  ...defaultMetadata,
  title: 'Process | Syllabus',
};

const Process02 = () => {
  return (
    <main className="bg-background-3 dark:bg-background-7">
      <ProcessStep />
      <ProcessOperation />
      <CTAV1
        className="dark:bg-background-5 bg-white"
        badgeText="Get started"
        badgeClass="!badge-cyan-v2"
        ctaHeading="Ready to streamline your campus placement process?"
        description="Connect students, placement officers, recruiters, and HR in one transparent, real-time workflow."
        ctaBtnText="Get started"
      />
    </main>
  );
};

Process02.displayName = 'Process02';
export default Process02;
