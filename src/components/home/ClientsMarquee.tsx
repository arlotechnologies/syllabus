import accentureLogo from '@public/images/mnc/accenture.svg';
import appleLogo from '@public/images/mnc/apple.svg';
import atlassianLogo from '@public/images/mnc/atlassian.svg';
import ciscoLogo from '@public/images/mnc/cisco.svg';
import googleLogo from '@public/images/mnc/google.svg';
import infosysLogo from '@public/images/mnc/infosys.svg';
import intelLogo from '@public/images/mnc/intel.svg';
import metaLogo from '@public/images/mnc/meta.svg';
import nvidiaLogo from '@public/images/mnc/nvidia.svg';
import qualcommLogo from '@public/images/mnc/qualcomm.svg';
import sapLogo from '@public/images/mnc/sap.svg';
import stripeLogo from '@public/images/mnc/stripe.svg';
import uberLogo from '@public/images/mnc/uber.svg';
import wiproLogo from '@public/images/mnc/wipro.svg';
import Image from 'next/image';
import Marquee from 'react-fast-marquee';
import RevealAnimation from '../animation/RevealAnimation';

const MNC_LOGOS = [
  { name: 'Google', src: googleLogo },
  { name: 'Apple', src: appleLogo },
  { name: 'Meta', src: metaLogo },
  { name: 'NVIDIA', src: nvidiaLogo },
  { name: 'Intel', src: intelLogo },
  { name: 'Qualcomm', src: qualcommLogo },
  { name: 'Cisco', src: ciscoLogo },
  { name: 'Atlassian', src: atlassianLogo },
  { name: 'Stripe', src: stripeLogo },
  { name: 'Uber', src: uberLogo },
  { name: 'SAP', src: sapLogo },
  { name: 'Accenture', src: accentureLogo },
  { name: 'Infosys', src: infosysLogo },
  { name: 'Wipro', src: wiproLogo },
];

const ClientsMarquee = () => {
  return (
    <section aria-label="Top technology companies">
      <RevealAnimation delay={0.2}>
        <div className="relative overflow-hidden">
          <div className="dark:from-background-5 pointer-events-none absolute top-0 left-0 z-40 h-full w-[12%] bg-gradient-to-r from-white to-transparent md:w-[16%]" />
          <div className="dark:from-background-5 pointer-events-none absolute top-0 right-0 z-40 h-full w-[12%] bg-gradient-to-l from-white to-transparent md:w-[16%]" />
          <Marquee autoFill pauseOnHover speed={38}>
            <div className="flex items-center gap-12 py-7 pr-12 md:gap-16 md:pr-16">
              {MNC_LOGOS.map((company) => (
                <figure
                  key={company.name}
                  className="flex h-12 shrink-0 items-center justify-center opacity-90 transition-opacity duration-200 hover:opacity-100">
                  <Image
                    src={company.src}
                    alt={company.name}
                    loading="lazy"
                    className="h-9 w-auto object-contain md:h-10"
                  />
                </figure>
              ))}
            </div>
          </Marquee>
        </div>
      </RevealAnimation>
    </section>
  );
};

ClientsMarquee.displayName = 'ClientsMarquee';
export default ClientsMarquee;
