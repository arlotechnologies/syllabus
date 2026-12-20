import Marquee from 'react-fast-marquee';
import RevealAnimation from '../animation/RevealAnimation';

import adminsAvatar from '@public/images/portals/admins.svg';
import alumniAvatar from '@public/images/portals/alumni.svg';
import collegesAvatar from '@public/images/portals/colleges.svg';
import hrManagersAvatar from '@public/images/portals/hr-managers.svg';
import mentorsAvatar from '@public/images/portals/mentors.svg';
import placementCellsAvatar from '@public/images/portals/placement-cells.svg';
import recruitersAvatar from '@public/images/portals/recruiters.svg';
import studentsAvatar from '@public/images/portals/students.svg';
import compilerFeatureImg from '@public/images/Online Compiler_ Code in Seconds.png';
import Image from 'next/image';
import FeaturesFileCard from './FeaturesFileCard';

const voicesTop = [
  { id: 1, name: 'Students', avatar: studentsAvatar },
  { id: 2, name: 'Recruiters', avatar: recruitersAvatar },
  { id: 3, name: 'HR Managers', avatar: hrManagersAvatar },
  { id: 4, name: 'Colleges', avatar: collegesAvatar },
];

const voicesBottom = [
  { id: 1, name: 'Placement Cells', avatar: placementCellsAvatar },
  { id: 2, name: 'Admins', avatar: adminsAvatar },
  { id: 3, name: 'Mentors', avatar: mentorsAvatar },
  { id: 4, name: 'Alumni', avatar: alumniAvatar },
];

const Features = () => {
  return (
    <section className="max-[1920px]:px-5">
      <div className="bg-background-12 mx-auto max-w-[1880px] rounded-3xl py-20 lg:rounded-4xl lg:py-30 xl:py-39">
        <div className="main-container">
          <div className="mb-10 space-y-4 text-center md:mb-14 lg:mx-auto lg:max-w-[740px]">
            <RevealAnimation delay={0.1}>
              <span className="badge badge-white-v2 text-secondary font-medium">Features</span>
            </RevealAnimation>
            <RevealAnimation delay={0.2}>
              <h2>One platform for every step of campus hiring.</h2>
            </RevealAnimation>
          </div>
          {/* features grid */}
          <div className="grid grid-cols-12 gap-y-10 md:gap-x-8">
            {/* feature item 1 */}
            <RevealAnimation delay={0.1}>
              <div className="col-span-12 md:col-span-6">
                <div className="flex h-full max-w-full flex-col justify-between gap-6 overflow-hidden rounded-[20px] bg-gradient-to-b from-[#f4efff] via-[#faf8ff] to-white p-5 sm:p-8 md:p-6 lg:p-8 xl:p-10.5">
                  <RevealAnimation delay={0.2}>
                    <figure className="mx-auto w-full overflow-hidden rounded-2xl">
                      <Image
                        src={compilerFeatureImg}
                        alt="Online Compiler — Write, compile, and run code in seconds"
                        sizes="(max-width: 768px) 100vw, 50vw"
                        className="h-auto w-full object-contain"
                      />
                    </figure>
                  </RevealAnimation>
                  <RevealAnimation delay={0.2}>
                    <div className="max-md:space-y-0.5 md:space-y-1.5">
                      <h3 className="text-heading-6 md:text-heading-5">Code, test &amp; debug in 35+ languages</h3>
                      <p className="max-w-[450px]">
                        Write and run code in-browser or on our cloud engine with custom test cases, DSA starters, and instant AI error explanations.
                      </p>
                    </div>
                  </RevealAnimation>
                </div>
              </div>
            </RevealAnimation>
            {/* feature item 2 */}
            <div className="col-span-12 space-y-8 md:col-span-6">
              <RevealAnimation delay={0.4}>
                <div className="space-y-6 rounded-[20px] bg-white p-5 sm:p-8 md:p-5 xl:p-8">
                  <div className="bg-background-12 relative space-y-7 overflow-hidden rounded-2xl pt-[25px] pb-[27px]">
                    {/* Left gradient overlay */}
                    <div className="from-background-12 pointer-events-none absolute top-0 left-0 z-10 h-full w-[20%] bg-gradient-to-r to-transparent" />
                    {/* Right gradient overlay */}
                    <div className="from-background-12 pointer-events-none absolute top-0 right-0 z-10 h-full w-[20%] bg-gradient-to-l to-transparent" />
                    <Marquee autoFill>
                      <div className="flex items-center gap-x-6 pr-6">
                        {voicesTop.map((voice) => (
                          <div
                            key={voice.id}
                            className="inline-flex shrink-0 items-center gap-x-3 rounded-full bg-white py-1.5 pl-1.5 pr-5 shadow-xs">
                            <figure className="size-12 shrink-0 overflow-hidden rounded-full sm:size-14">
                              <Image
                                src={voice.avatar}
                                alt={voice.name}
                                className="size-full object-cover"
                              />
                            </figure>
                            <span className="text-it-heading-6 text-secondary whitespace-nowrap font-normal">
                              {voice.name}
                            </span>
                          </div>
                        ))}
                      </div>
                    </Marquee>
                    <Marquee direction="right" autoFill>
                      <div className="flex items-center gap-x-6 pr-6">
                        {voicesBottom.map((voice) => (
                          <div
                            key={voice.id}
                            className="inline-flex shrink-0 items-center gap-x-3 rounded-full bg-white py-1.5 pl-1.5 pr-5 shadow-xs">
                            <figure className="size-12 shrink-0 overflow-hidden rounded-full sm:size-14">
                              <Image
                                src={voice.avatar}
                                alt={voice.name}
                                className="size-full object-cover"
                              />
                            </figure>
                            <span className="text-it-heading-6 text-secondary whitespace-nowrap font-normal">
                              {voice.name}
                            </span>
                          </div>
                        ))}
                      </div>
                    </Marquee>
                  </div>
                  <RevealAnimation delay={0.4} start="top 97%">
                    <div className="max-md:space-y-0.5 md:space-y-1.5">
                      <h3 className="text-heading-6 md:text-heading-5">Five connected portals, zero silos.</h3>
                      <p className="max-w-[450px]">
                        Students, recruiters, placement officers, HR managers, and admins collaborate in real time with live sync across every drive.
                      </p>
                    </div>
                  </RevealAnimation>
                </div>
              </RevealAnimation>
              <FeaturesFileCard />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

Features.displayName = 'Features';
export default Features;
