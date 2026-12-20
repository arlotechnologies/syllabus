import accentureLogo from '@public/images/mnc/accenture.svg';
import appleLogo from '@public/images/mnc/apple.svg';
import ciscoLogo from '@public/images/mnc/cisco.svg';
import googleLogo from '@public/images/mnc/google.svg';
import infosysLogo from '@public/images/mnc/infosys.svg';
import intelLogo from '@public/images/mnc/intel.svg';
import metaLogo from '@public/images/mnc/meta.svg';
import nvidiaLogo from '@public/images/mnc/nvidia.svg';
import qualcommLogo from '@public/images/mnc/qualcomm.svg';
import wiproLogo from '@public/images/mnc/wipro.svg';
import collegesAvatar from '@public/images/portals/colleges.svg';
import recruitersAvatar from '@public/images/portals/recruiters.svg';
import studentsAvatar from '@public/images/portals/students.svg';
import gradient6Img from '@public/images/ns-img-498.png';
import Image from 'next/image';
import Marquee from 'react-fast-marquee';
import RevealAnimation from '../animation/RevealAnimation';

const LOGOS = [
  { name: 'Google', src: googleLogo },
  { name: 'Apple', src: appleLogo },
  { name: 'Meta', src: metaLogo },
  { name: 'NVIDIA', src: nvidiaLogo },
  { name: 'Intel', src: intelLogo },
  { name: 'Qualcomm', src: qualcommLogo },
  { name: 'Cisco', src: ciscoLogo },
  { name: 'Accenture', src: accentureLogo },
  { name: 'Infosys', src: infosysLogo },
  { name: 'Wipro', src: wiproLogo },
];

const Client = () => {
  return (
    <section>
      <RevealAnimation delay={0.2}>
        <div className="main-container bg-background-3 dark:bg-background-5 relative -z-0 overflow-hidden rounded-4xl py-[100px] text-center">
          <div
            className="pointer-events-none absolute -top-[164%] -left-[35%] -z-10 h-full w-full rotate-[21deg] select-none"
            aria-hidden="true">
            <Image src={gradient6Img} alt="Decorative gradient background overlay" className="scale-[60%]" />
          </div>
          <article className="space-y-4 pb-10 text-center">
            <div className="flex justify-center -space-x-2.5" aria-label="Syllabus ecosystem roles">
              <Image className="ring-accent inline-block size-[38px] rounded-full ring-2 dark:ring-black" src={studentsAvatar} alt="Students" width={38} height={38} />
              <Image className="ring-accent inline-block size-[38px] rounded-full ring-2 dark:ring-black" src={recruitersAvatar} alt="Recruiters" width={38} height={38} />
              <Image className="ring-accent relative z-0 inline-block size-[38px] rounded-full ring-2 dark:ring-black" src={collegesAvatar} alt="Colleges" width={38} height={38} />
              <div className="bg-blue-600 ring-accent text-white text-tagline-3 relative z-10 inline-flex size-[38px] items-center justify-center rounded-full font-semibold ring-2 dark:ring-black">
                5+
              </div>
            </div>
            <div>
              <p className="text-tagline-2 text-secondary dark:text-accent font-medium">Built for students, colleges &amp; recruiters</p>
              <p className="text-tagline-3">One connected campus placement workspace</p>
            </div>
          </article>
          <div className="relative mx-auto max-w-[1130px] overflow-hidden">
            <div className="from-background-3 dark:from-background-5 pointer-events-none absolute top-5 left-0 z-40 h-full w-[7%] bg-gradient-to-r to-transparent" />
            <div className="from-background-3 dark:from-background-5 pointer-events-none absolute top-5 right-0 z-40 h-full w-[7%] bg-gradient-to-l to-transparent" />
            <Marquee autoFill pauseOnHover speed={40}>
              <div className="border-secondary/10 dark:border-accent/10 flex items-center justify-center gap-12 border-t pt-10 pr-12">
                {LOGOS.map((company) => (
                  <figure key={company.name} className="flex h-10 shrink-0 items-center justify-center">
                    <Image src={company.src} alt={company.name} className="h-8 w-auto object-contain md:h-9" loading="lazy" />
                  </figure>
                ))}
              </div>
            </Marquee>
          </div>
        </div>
      </RevealAnimation>
    </section>
  );
};

export default Client;
