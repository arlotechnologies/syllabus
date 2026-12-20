import accentureLogo from '@public/images/mnc/accenture.svg';
import appleLogo from '@public/images/mnc/apple.svg';
import atlassianLogo from '@public/images/mnc/atlassian.svg';
import ciscoLogo from '@public/images/mnc/cisco.svg';
import googleLogo from '@public/images/mnc/google.svg';
import infosysLogo from '@public/images/mnc/infosys.svg';
import metaLogo from '@public/images/mnc/meta.svg';
import nvidiaLogo from '@public/images/mnc/nvidia.svg';
import stripeLogo from '@public/images/mnc/stripe.svg';
import Image from 'next/image';
import Marquee from 'react-fast-marquee';
import RevealAnimation from '../animation/RevealAnimation';

const clientLogos = [
  { id: 'google', name: 'Google', src: googleLogo },
  { id: 'apple', name: 'Apple', src: appleLogo },
  { id: 'meta', name: 'Meta', src: metaLogo },
  { id: 'nvidia', name: 'NVIDIA', src: nvidiaLogo },
  { id: 'cisco', name: 'Cisco', src: ciscoLogo },
  { id: 'atlassian', name: 'Atlassian', src: atlassianLogo },
  { id: 'stripe', name: 'Stripe', src: stripeLogo },
  { id: 'accenture', name: 'Accenture', src: accentureLogo },
  { id: 'infosys', name: 'Infosys', src: infosysLogo },
];

const Clients = () => {
  return (
    <section className="py-16 lg:py-20 xl:py-28">
      <div className="main-container">
        <div className="text-center">
          <RevealAnimation delay={0.1}>
            <h2 className="text-heading-3">Preparing students for modern technology careers</h2>
          </RevealAnimation>
        </div>
      </div>
      <div className="py-14">
        <RevealAnimation delay={0.2}>
          <Marquee autoFill pauseOnHover speed={34}>
            <div className="flex items-center justify-center gap-12 pr-12">
              {clientLogos.map((logo) => (
                <figure key={logo.id} className="flex h-10 shrink-0 items-center justify-center">
                  <Image src={logo.src} alt={logo.name} className="h-8 w-auto object-contain md:h-9" loading="lazy" />
                </figure>
              ))}
            </div>
          </Marquee>
        </RevealAnimation>
      </div>
    </section>
  );
};

export default Clients;
