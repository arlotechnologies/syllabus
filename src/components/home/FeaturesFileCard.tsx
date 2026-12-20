'use client';
import { useGSAP } from '@gsap/react';
import liveJobsCard from '@public/images/features/live-jobs-card.svg';
import offerShieldCard from '@public/images/features/offer-shield-card.svg';
import atsMatchCard from '@public/images/features/ats-match-card.svg';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Image from 'next/image';
import { useRef } from 'react';
import RevealAnimation from '../animation/RevealAnimation';

gsap.registerPlugin(ScrollTrigger);

const FeaturesFileCard = () => {
  const featureCard1Ref = useRef<HTMLElement>(null);
  const featureCard2Ref = useRef<HTMLElement>(null);
  const featureCard3Ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const featureCard1 = featureCard1Ref.current;
      const featureCard2 = featureCard2Ref.current;
      const featureCard3 = featureCard3Ref.current;

      if (featureCard1) {
        gsap.from(featureCard1, {
          x: 100,
          rotation: 0,
          duration: 0.8,
          delay: 0.7,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: featureCard1,
            start: 'top 90%',
            end: 'bottom 20%',
            scrub: 2,
          },
        });
      }

      if (featureCard2) {
        gsap.from(featureCard2, {
          rotation: 18,
          duration: 0.8,
          delay: 0.9,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: featureCard2,
            start: 'top 90%',
            end: 'bottom 20%',
            scrub: 2,
          },
        });
      }

      if (featureCard3) {
        gsap.from(featureCard3, {
          x: -100,
          rotation: 0,
          duration: 0.8,
          delay: 1.1,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: featureCard3,
            start: 'top 90%',
            end: 'bottom 20%',
            scrub: 2,
          },
        });
      }
    },
    { scope: featureCard1Ref },
  );

  return (
    <RevealAnimation delay={0.2}>
      <div className="space-y-8 rounded-[20px] bg-white p-5 sm:p-8 md:p-5 xl:p-8">
        <div className="flex items-center justify-center -space-x-10 py-2">
          <figure
            ref={featureCard1Ref}
            className="shadow-13 w-full max-w-[214px] rotate-[-10deg] overflow-hidden rounded-[22px]">
            <Image src={liveJobsCard} alt="Live Jobs — Tech and Govt Boards" className="h-auto w-full object-contain" />
          </figure>
          <figure
            ref={featureCard2Ref}
            className="shadow-13 relative z-10 w-full max-w-[224px] -translate-y-2 overflow-hidden rounded-[22px]">
            <Image src={offerShieldCard} alt="Offer Shield — SHA-256 Verified" className="h-auto w-full object-contain" />
          </figure>
          <figure
            ref={featureCard3Ref}
            className="shadow-13 relative z-[5] w-full max-w-[214px] rotate-[10deg] overflow-hidden rounded-[22px]">
            <Image src={atsMatchCard} alt="ATS Match — Keyword Insights" className="h-auto w-full object-contain" />
          </figure>
        </div>
        <RevealAnimation delay={0.1} start="top 97%">
          <div className="relative z-20 max-md:space-y-0.5">
            <h3 className="text-heading-6 md:text-heading-5">Live job feeds &amp; verified offers.</h3>
            <p className="max-w-[450px]">
              Discover roles aggregated from top tech and govt boards, match your resume with ATS insights, and verify every offer with Offer Shield.
            </p>
          </div>
        </RevealAnimation>
      </div>
    </RevealAnimation>
  );
};

FeaturesFileCard.displayName = 'FeaturesFileCard';
export default FeaturesFileCard;
