'use client';
import { useWordAnimation } from '@/hooks/useWordAnimation';
import RevealAnimation from '../animation/RevealAnimation';

const WhatWeDo = () => {
  const { titleRef } = useWordAnimation({
    start: 'top 80%',
  });
  return (
    <section className="max-[1920px]:px-5">
      <RevealAnimation delay={0.2}>
        <div className="bg-secondary mx-auto max-w-[1600px] rounded-3xl px-5 py-10 lg:py-14 xl:rounded-4xl xl:py-16">
          <div className="mx-auto max-w-[1040px] py-6 lg:py-10 xl:py-12">
            <h2
              ref={titleRef}
              className="split-text-team-title text-accent font-inter-tight text-heading-6 sm:text-heading-5 md:text-heading-4 lg:text-heading-3 xl:text-heading-2 text-center font-light wrap-break-word 2xl:text-[48px] 2xl:leading-[125%]">
              Helping students, colleges and recruiters turn campus placement into a transparent, data-driven journey, from the first resume upload to the verified offer letter.
            </h2>
          </div>
        </div>
      </RevealAnimation>
    </section>
  );
};

WhatWeDo.displayName = 'WhatWeDo';
export default WhatWeDo;
