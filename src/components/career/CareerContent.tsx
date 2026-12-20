import bannerImage from '@public/images/ns-img-379.png';
import Image from 'next/image';
import RevealAnimation from '../animation/RevealAnimation';

const CareerContent = () => {
  return (
    <section className="pt-32 pb-[100px] sm:pt-36 md:pt-42 xl:pt-[180px] xl:pb-[100px]">
      <div className="main-container">
        <div className="mb-[70px] space-y-3 text-center">
          <RevealAnimation delay={0.3}>
            <h2>
              We&apos;re building the future of Syllabus— <br className="hidden md:block" />
              come build it with us.
            </h2>
          </RevealAnimation>
        </div>
        <RevealAnimation delay={0.4}>
          <figure className="mb-18">
            <Image src={bannerImage} alt="Syllabus India team collaboration" className="rounded-2xl" />
          </figure>
        </RevealAnimation>
        <RevealAnimation delay={0.5}>
          <div className="mx-auto max-w-[840px] space-y-6">
            <h4>Become part of a team shaping campus careers across India.</h4>
            <p>
              At Syllabus India, we build practical tools that help students move from classroom theory to verified internships, interviews, and full-time engineering roles without guesswork.
            </p>
            <p>
              Our engineering, design, and campus partnerships teams care deeply about transparent ATS feedback, trustworthy offer verification, multilingual AI tutoring, and fast browser-based coding tools.
            </p>
            <p>
              If you enjoy shipping high-impact education software alongside colleges, mentors, and recruiters, explore our open roles or reach out through the contact page.
            </p>
          </div>
        </RevealAnimation>
      </div>
    </section>
  );
};

export default CareerContent;
