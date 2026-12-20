import { ICaseStudy } from '@/interface';
import getMarkDownData from '@/utils/getMarkDownData';
import Image from 'next/image';
import Link from 'next/link';
import RevealAnimation from '../animation/RevealAnimation';
import LinkButton from '../ui/button/Button';

const CaseStudy = () => {
  const caseStudyData = getMarkDownData<ICaseStudy & { [key: string]: unknown }>('src/data/case-study').filter(
    (project) => project.showHomePage === true,
  );
  const [first, ...rest] = caseStudyData;

  const Card = ({ study, tall }: { study: (typeof caseStudyData)[number]; tall?: boolean }) => (
    <figure className="space-y-6">
      <Link href={`/case-study/${study.slug}`} className="block">
        <div
          className={`group relative w-full cursor-pointer overflow-hidden rounded-[20px] bg-[#edf6fb] aspect-[1672/941] ${tall ? 'max-h-[726px]' : 'max-h-[420px]'}`}>
          <Image
            src={study.thumbnail || ''}
            fill
            sizes={tall ? '(max-width: 1280px) 100vw, 1290px' : '(max-width: 1024px) 100vw, 620px'}
            className="h-full w-full rounded-[20px] object-cover object-top transition-transform duration-500 group-hover:scale-105"
            alt={study.title}
          />
        </div>
      </Link>
      <figcaption className="space-y-2">
        <Link href={`/case-study/${study.slug}`}>
          <h3 className="text-heading-5 hover:text-primary-500 transition-colors">{study.title}</h3>
        </Link>
        <p>{typeof study.result === 'string' && study.result ? study.result : study.description}</p>
      </figcaption>
    </figure>
  );

  return (
    <section className="py-16 lg:py-20 xl:py-25">
      <div className="main-container">
        <div className="mb-10 text-center lg:mb-[70px]">
          <div className="space-y-3">
            <RevealAnimation delay={0.1}>
              <h2>See Syllabus in action.</h2>
            </RevealAnimation>
            <RevealAnimation delay={0.2}>
              <p className="mx-auto max-w-[680px]">
                Real campus drives, real outcomes: how colleges and recruiters use Syllabus to screen faster, hire better and report with confidence.
              </p>
            </RevealAnimation>
          </div>
        </div>
        <div className="mb-14">
          <div className="grid grid-cols-12 gap-y-14 lg:gap-x-14">
            {first && (
              <RevealAnimation delay={0.3}>
                <div className="col-span-12">
                  <Card study={first} tall />
                </div>
              </RevealAnimation>
            )}
            {rest.map((study, i) => (
              <RevealAnimation key={study.slug} delay={0.3 + i * 0.1}>
                <div className="col-span-12 lg:col-span-6">
                  <Card study={study} />
                </div>
              </RevealAnimation>
            ))}
          </div>
        </div>
        <RevealAnimation delay={0.2}>
          <div className="group text-center">
            <LinkButton href="/case-study" btnClass="btn-xl-v2 btn-secondary-v2 group-hover/btn-v2:btn-primary-v2">
              See all case studies
            </LinkButton>
          </div>
        </RevealAnimation>
      </div>
    </section>
  );
};

CaseStudy.displayName = 'CaseStudy';
export default CaseStudy;
