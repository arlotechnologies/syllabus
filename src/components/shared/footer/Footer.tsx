import { footerLinks } from '@/data/footer-data';
import { cn } from '@/utils/cn';
import behance from '@public/images/icons/behance.svg';
import dribbble from '@public/images/icons/dribbble.svg';
import facebook from '@public/images/icons/facebook.svg';
import instagram from '@public/images/icons/instagram.svg';
import linkedin from '@public/images/icons/linkedin.svg';
import youtube from '@public/images/icons/youtube.svg';
import gradientImg from '@public/images/ns-img-532.png';
import darkLogo from '@public/images/shared/syllabus-logo-white.png';
import Image from 'next/image';
import Link from 'next/link';

const Footer = ({ className }: { className?: string }) => {
  return (
    <footer className={cn('bg-secondary dark:bg-background-8 relative z-10 overflow-hidden', className)}>
      <figure className="pointer-events-none absolute -top-[1320px] left-1/2 -z-1 size-[1635px] -translate-x-1/2 select-none">
        <Image src={gradientImg} alt="footer-four-gradient" className="size-full object-cover" />
      </figure>
      <div className="main-container px-5">
        <div className="grid grid-cols-12 justify-between gap-x-0 gap-y-16 pt-16 pb-12 xl:pt-[90px]">
          <div className="col-span-12 xl:col-span-4">
            <div className="max-w-[306px]">
              <figure>
                <Image src={darkLogo} alt="Syllabus logo" />
              </figure>
              <p className="text-accent/60 text-tagline-1 mt-4 mb-7 font-normal">
                Campus placement and career tools for students, colleges and recruiters, from the first resume to the verified offer.
              </p>
              <div className="flex items-center gap-3">
                <Link target="_blank" href="https://www.facebook.com" className="footer-social-link">
                  <span className="sr-only">Facebook</span>
                  <Image className="size-6" src={facebook} alt="Facebook" />
                </Link>
                <div className="bg-stroke-1/20 h-6 w-px" />
                <Link target="_blank" href="https://www.instagram.com" className="footer-social-link">
                  <span className="sr-only">Instagram</span>
                  <Image className="size-6" src={instagram} alt="Instagram" />
                </Link>
                <div className="bg-stroke-1/20 h-6 w-px" />
                <Link target="_blank" href="https://www.youtube.com" className="footer-social-link">
                  <span className="sr-only">Youtube</span>
                  <Image className="size-6" src={youtube} alt="Youtube" />
                </Link>
                <div className="bg-stroke-1/20 h-6 w-px" />
                <Link target="_blank" href="https://www.linkedin.com" className="footer-social-link">
                  <span className="sr-only">LinkedIn</span>
                  <Image className="size-6" src={linkedin} alt="LinkedIn" />
                </Link>
                <div className="bg-stroke-1/20 h-6 w-px" />
                <Link target="_blank" href="https://www.dribbble.com" className="footer-social-link">
                  <span className="sr-only">Dribbble</span>
                  <Image className="size-6" src={dribbble} alt="Dribbble" />
                </Link>
                <div className="bg-stroke-1/20 h-6 w-px" />
                <Link target="_blank" href="https://www.behance.net" className="footer-social-link">
                  <span className="sr-only">Behance</span>
                  <Image className="size-6" src={behance} alt="Behance" />
                </Link>
              </div>
            </div>
          </div>
          <div className="col-span-12 grid grid-cols-12 gap-x-0 gap-y-8 xl:col-span-8">
            {footerLinks.map(({ title, links }) => (
              <div className="col-span-12 md:col-span-4" key={title}>
                <div className="space-y-8">
                  <p className="sm:text-heading-6 text-tagline-1 text-primary-50 font-normal">{title}</p>
                  <ul className="space-y-5">
                    {links.map(({ label, href }) => (
                      <li key={label}>
                        <Link href={href} className="footer-link">
                          {label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="border-t border-white/15 pt-[26px] pb-[42px] text-center">
          <p className="text-tagline-1 text-primary-50 font-normal">
            Copyright © Syllabus. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};
Footer.displayName = 'Footer';
export default Footer;
