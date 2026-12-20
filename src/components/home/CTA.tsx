import { GrainGradient } from '../ui/grain-gradient';
import RevealAnimation from '../animation/RevealAnimation';
import LinkButton from '../ui/button/Button';

const CTA = () => {
  return (
    <section className="px-5 pt-14 pb-14 md:pt-16 md:pb-16 lg:pt-[88px] lg:pb-[88px] xl:pt-[112px] xl:pb-[112px]">
      <div className="relative mx-auto max-w-[1290px] overflow-hidden rounded-[32px] bg-[#1a1a1c]">
        <GrainGradient className="absolute inset-0 size-full" colorLight="#c3b1ff" colorMid="#864ffe" colorDark="#14101f" angle={-20} curve={0.5} softness={0.35} grain={0.4} speed={0.6} />
        <div className="relative z-10 mx-auto max-w-[649px] space-y-8 px-6 py-20 text-center md:py-28">
          <RevealAnimation delay={0.1}>
            <h2 className="!text-white">Start your campus placement journey with Syllabus.</h2>
          </RevealAnimation>
          <RevealAnimation delay={0.2}>
            <p className="mx-auto max-w-[520px] !text-white/80">Upload a resume, see your ATS score in seconds, and walk into your next drive prepared.</p>
          </RevealAnimation>
          <div className="flex flex-col items-center justify-center gap-x-4 gap-y-3 md:flex-row md:gap-y-0">
            <RevealAnimation delay={0.4} direction="left" offset={50}>
              <div className="group w-[90%] list-none sm:w-auto">
                <LinkButton href="/signup" btnClass="btn-xl-v2 btn-v2-white group-hover/btn-v2:btn-secondary-v2"> Create account
                </LinkButton>
              </div>
            </RevealAnimation>
            <RevealAnimation delay={0.5} direction="left" offset={50}>
              <div className="group w-[90%] list-none sm:w-auto">
                <LinkButton href="/contact-us" btnClass="btn-xl-v2 btn-ash-v2 !border-0 group-hover/btn-v2:btn-secondary-v2"> Book a demo
                </LinkButton>
              </div>
            </RevealAnimation>
          </div>
        </div>
      </div>
    </section>
  );
};

CTA.displayName = 'CTA';
export default CTA;
