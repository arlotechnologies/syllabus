import Integration from '@/components/integration/Integration';
import Process from '@/components/integration/Process';
import CTAV1 from '@/components/shared/cta/CTAV1';
import { defaultMetadata } from '@/utils/generateMetaData';
import { Metadata } from 'next';

export const metadata: Metadata = {
  ...defaultMetadata,
  title: 'Integration | Syllabus',
};

const Integration02 = () => {
  return (
    <main className="bg-background-1 dark:bg-background-6">
      <Integration />
      <Process />
      <CTAV1
        className="dark:bg-background-8 bg-white"
        badgeText="Get started"
        badgeClass="!badge-green"
        ctaHeading="Connect your job feeds, AI models, and code runners"
        description="Integrate Neon Postgres, Arlo Auth, OpenAI-compatible LLMs, and Judge0/Piston in minutes."
        ctaBtnText="Get started"
      />
    </main>
  );
};

Integration02.displayName = 'Integration02';
export default Integration02;
