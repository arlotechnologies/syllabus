import CTAV1 from '@/components/shared/cta/CTAV1';
import Contact from '@/components/support/Contact';
import NeedHelp from '@/components/support/NeedHelp';
import Services from '@/components/support/Services';
import { defaultMetadata } from '@/utils/generateMetaData';
import { Metadata } from 'next';

export const metadata: Metadata = {
  ...defaultMetadata,
  title: 'Support | Syllabus',
};

const Support = () => {
  return (
    <main className="bg-background-3 dark:bg-background-7">
      <NeedHelp />
      <Services />
      <Contact />
      <CTAV1
        className="dark:bg-background-5 bg-white"
        badgeClass="badge-green"
        badgeText="Get Started"
        ctaHeading="Need help setting up your campus workspace?"
        description="Our team helps placement cells, recruiters, and students get onboarded quickly."
        ctaBtnText="Get started"
      />
    </main>
  );
};

export default Support;
