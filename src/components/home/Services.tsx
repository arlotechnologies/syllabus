import { IService } from '@/interface';
import getMarkDownData from '@/utils/getMarkDownData';
import newArrowWhite from '@public/images/icons/new-arrow-white.svg';
import Image from 'next/image';
import Link from 'next/link';
import RevealAnimation from '../animation/RevealAnimation';

const Services = () => {
  const services = getMarkDownData<IService & { [key: string]: unknown }>('src/data/services').filter(
    (service) => service.showHomePage === true,
  );

  return (
    <section className="mt-10 overflow-hidden py-14 md:py-16 lg:py-24 xl:py-28">
      <div className="main-container">
        <div className="mb-11 text-center lg:mx-auto lg:mb-9 lg:max-w-[730px]">
          <RevealAnimation delay={0.1}>
            <span className="badge badge-gray-light-v2 mb-5">Our Services</span>
          </RevealAnimation>
          <RevealAnimation delay={0.2}>
            <h2 className="mb-1 md:mb-3">Leading colleges and recruiters rely on Syllabus.</h2>
          </RevealAnimation>
          <RevealAnimation delay={0.3}>
            <p className="lg:mx-auto lg:max-w-[530px]">
              Every module is built to remove friction from campus hiring, for students, placement cells and employers alike.
            </p>
          </RevealAnimation>
        </div>
        {/* services cards */}
        <div className="grid grid-cols-12 gap-y-6 md:gap-6">
          {/* service card 01 */}
          <RevealAnimation delay={0.1}>
            <div className="group/card-img col-span-12">
              <div className="bg-background-12 border-background-12 grid h-full grid-cols-12 gap-y-6 overflow-hidden rounded-4xl border px-5 pt-8 md:gap-6 md:px-8">
                <aside className="col-span-12 flex flex-col justify-between space-y-5 pt-14 pb-9 md:col-span-5 lg:col-span-4">
                  <blockquote className="space-y-2">
                    <h3 className="text-heading-5 md:text-heading-4 line-clamp-2">{services[6]?.title}</h3>
                    <p className="text-tagline-1 text-secondary/60 line-clamp-4">{services[6]?.description}</p>
                  </blockquote>
                  <Link
                    href={`services/${services[6].slug || ''}`}
                    className="hover:bg-[#2563eb] group bg-secondary relative flex h-10 w-18 items-center justify-center space-y-5 overflow-hidden rounded-[40px] p-4 ring-8 ring-white transition-all duration-500 ease-in-out md:h-13 md:w-22 md:p-5">
                    <figure className="relative size-6 items-center justify-center overflow-hidden">
                      <Image
                        src={newArrowWhite}
                        alt="new-arrow"
                        className="absolute inset-0 size-full -translate-x-6 object-cover transition-transform duration-400 ease-in-out group-hover:translate-x-1"
                      />
                      <Image
                        src={newArrowWhite}
                        alt="new-arrow"
                        className="size-full object-cover transition-transform duration-400 ease-in-out group-hover:translate-x-6"
                      />
                    </figure>
                  </Link>
                </aside>
                <figure className="col-span-12 mx-auto aspect-[1672/941] w-full max-w-[905px] overflow-hidden rounded-t-2xl border border-b-0 border-[#e7e2f8] bg-[#faf9ff] md:col-span-7 md:rounded-t-[20px] lg:col-span-8">
                  <Image
                    src={services[6]?.image}
                    width={1672}
                    height={941}
                    alt={(services[6]?.imgAlt as string) || 'Online Compiler & Career Hub'}
                    sizes="(max-width: 768px) 100vw, 905px"
                    className="h-full w-full object-contain transition-transform duration-500 ease-in-out group-hover/card-img:scale-[1.03]"
                  />
                </figure>
              </div>
            </div>
          </RevealAnimation>
          {/* service card 02 */}
          <RevealAnimation delay={0.2} direction="left">
            <div className="group/card-img col-span-12 lg:col-span-6">
              <div className="bg-background-12 border-background-12 grid h-full grid-cols-12 gap-y-16 rounded-3xl border p-5 md:gap-6 md:p-8">
                <aside className="col-span-12 flex flex-col justify-between space-y-5 pt-14 md:col-span-6">
                  <blockquote className="space-y-2">
                    <h3 className="text-heading-5 md:text-heading-4 line-clamp-2">{services[0]?.title}</h3>
                    <p className="text-tagline-1 text-secondary/60 line-clamp-4">{services[0]?.description}</p>
                  </blockquote>
                  <Link
                    href={`/services/${services[0].slug}`}
                    className="hover:bg-[#2563eb] group bg-secondary relative flex h-10 w-18 items-center justify-center space-y-5 overflow-hidden rounded-[40px] p-4 ring-8 ring-white transition-all duration-500 ease-in-out md:h-13 md:w-22 md:p-5">
                    <figure className="relative size-6 items-center justify-center overflow-hidden">
                      <Image
                        src={newArrowWhite}
                        alt="new-arrow"
                        className="absolute inset-0 size-full -translate-x-6 object-cover transition-transform duration-400 ease-in-out group-hover:translate-x-1"
                      />
                      <Image
                        src={newArrowWhite}
                        alt="new-arrow"
                        className="size-full object-cover transition-transform duration-400 ease-in-out group-hover:translate-x-6"
                      />
                    </figure>
                  </Link>
                </aside>
                <figure className="col-span-12 mx-auto h-[360px] w-full max-w-[905px] overflow-hidden rounded-lg transition-transform duration-500 ease-in-out group-hover/card-img:scale-105 md:col-span-6 md:h-full md:rounded-[20px]">
                  <Image
                    src={services[0]?.image}
                    width={292}
                    height={412}
                    alt="services"
                    className="h-full w-full object-cover"
                  />
                </figure>
              </div>
            </div>
          </RevealAnimation>
          {/* service card 03 */}
          <RevealAnimation delay={0.3} direction="right">
            <div className="group/card-img col-span-12 lg:col-span-6">
              <div className="bg-background-12 border-background-12 grid h-full grid-cols-12 items-center gap-y-8 rounded-3xl border p-5 md:gap-6 md:p-8">
                <aside className="col-span-12 flex h-full flex-col justify-between space-y-5 pt-6 md:col-span-5 md:pt-14">
                  <blockquote className="space-y-2">
                    <h3 className="text-heading-5 md:text-heading-4 line-clamp-2">{services[5]?.title}</h3>
                    <p className="text-tagline-1 text-secondary/60 line-clamp-4">{services[5]?.description}</p>
                  </blockquote>
                  <Link
                    href={`/services/${services[5].slug}`}
                    className="hover:bg-[#2563eb] group bg-secondary relative flex h-10 w-18 items-center justify-center space-y-5 overflow-hidden rounded-[40px] p-4 ring-8 ring-white transition-all duration-500 ease-in-out md:h-13 md:w-22 md:p-5">
                    <figure className="relative size-6 items-center justify-center overflow-hidden">
                      <Image
                        src={newArrowWhite}
                        alt="new-arrow"
                        className="absolute inset-0 size-full -translate-x-6 object-cover transition-transform duration-400 ease-in-out group-hover:translate-x-1"
                      />
                      <Image
                        src={newArrowWhite}
                        alt="new-arrow"
                        className="size-full object-cover transition-transform duration-400 ease-in-out group-hover:translate-x-6"
                      />
                    </figure>
                  </Link>
                </aside>
                <figure className="col-span-12 mx-auto aspect-square w-full max-w-[380px] overflow-hidden rounded-xl bg-[#14121d] transition-transform duration-500 ease-in-out group-hover/card-img:scale-[1.03] md:col-span-7 md:rounded-[20px]">
                  <Image
                    src={services[5]?.image}
                    width={1254}
                    height={1254}
                    alt={(services[5]?.imgAlt as string) || 'Offer Shield & Integrity'}
                    sizes="(max-width: 768px) 100vw, 360px"
                    className="h-full w-full object-contain"
                  />
                </figure>
              </div>
            </div>
          </RevealAnimation>
          {/* service card 04 */}
          <RevealAnimation delay={0.1} direction="left">
            <div className="group/card-img col-span-12 lg:col-span-6">
              <div className="bg-background-12 border-background-12 grid h-full grid-cols-12 gap-y-16 rounded-3xl border p-5 md:gap-6 md:p-8">
                <aside className="col-span-12 flex flex-col justify-between space-y-5 pt-14 md:col-span-6">
                  <blockquote className="space-y-2">
                    <h3 className="text-heading-5 md:text-heading-4 line-clamp-2">{services[7]?.title}</h3>
                    <p className="text-tagline-1 text-secondary/60 line-clamp-4">{services[7]?.description}</p>
                  </blockquote>
                  <Link
                    href={`/services/${services[7].slug}`}
                    className="hover:bg-[#2563eb] group bg-secondary relative flex h-10 w-18 items-center justify-center space-y-5 overflow-hidden rounded-[40px] p-4 ring-8 ring-white transition-all duration-500 ease-in-out md:h-13 md:w-22 md:p-5">
                    <figure className="relative size-6 items-center justify-center overflow-hidden">
                      <Image
                        src={newArrowWhite}
                        alt="new-arrow"
                        className="absolute inset-0 size-full -translate-x-6 object-cover transition-transform duration-400 ease-in-out group-hover:translate-x-1"
                      />
                      <Image
                        src={newArrowWhite}
                        alt="new-arrow"
                        className="size-full object-cover transition-transform duration-400 ease-in-out group-hover:translate-x-6"
                      />
                    </figure>
                  </Link>
                </aside>
                <figure className="col-span-12 mx-auto flex aspect-[4/5] w-full max-w-[340px] items-center justify-center self-center overflow-hidden rounded-xl bg-white transition-transform duration-500 ease-in-out group-hover/card-img:scale-[1.03] md:col-span-6 md:rounded-[20px]">
                  <Image
                    src={services[7]?.image}
                    width={1122}
                    height={1402}
                    alt={(services[7]?.imgAlt as string) || 'Syllabus AI & Mock Interviewer'}
                    sizes="(max-width: 768px) 100vw, 340px"
                    className="h-full w-full object-contain"
                  />
                </figure>
              </div>
            </div>
          </RevealAnimation>
          {/* service card 05 */}
          <RevealAnimation delay={0.2} direction="right">
            <div className="group/card-img col-span-12 lg:col-span-6">
              <div className="bg-background-12 border-background-12 grid h-full grid-cols-12 gap-y-16 rounded-3xl border p-5 md:gap-6 md:p-8">
                <aside className="col-span-12 flex flex-col justify-between space-y-5 pt-14 md:col-span-6">
                  <blockquote className="space-y-2">
                    <h3 className="text-heading-5 md:text-heading-4 line-clamp-2">{services[4]?.title}</h3>
                    <p className="text-tagline-1 text-secondary/60 line-clamp-4">{services[4]?.description}</p>
                  </blockquote>
                  <Link
                    href={`/services/${services[4].slug}`}
                    className="hover:bg-[#2563eb] group bg-secondary relative flex h-10 w-18 items-center justify-center space-y-5 overflow-hidden rounded-[40px] p-4 ring-8 ring-white transition-all duration-500 ease-in-out md:h-13 md:w-22 md:p-5">
                    <figure className="relative size-6 items-center justify-center overflow-hidden">
                      <Image
                        src={newArrowWhite}
                        alt="new-arrow"
                        className="absolute inset-0 size-full -translate-x-6 object-cover transition-transform duration-400 ease-in-out group-hover:translate-x-1"
                      />
                      <Image
                        src={newArrowWhite}
                        alt="new-arrow"
                        className="size-full object-cover transition-transform duration-400 ease-in-out group-hover:translate-x-6"
                      />
                    </figure>
                  </Link>
                </aside>
                <figure className="col-span-12 mx-auto flex aspect-[4/5] w-full max-w-[340px] items-center justify-center self-center overflow-hidden rounded-xl bg-[#f4f7fb] transition-transform duration-500 ease-in-out group-hover/card-img:scale-[1.03] md:col-span-6 md:rounded-[20px]">
                  <Image
                    src={services[4]?.image}
                    width={1122}
                    height={1402}
                    alt={(services[4]?.imgAlt as string) || 'NIRF / NAAC Analytics Engine'}
                    sizes="(max-width: 768px) 100vw, 340px"
                    className="h-full w-full object-contain"
                  />
                </figure>
              </div>
            </div>
          </RevealAnimation>
          {/* service card 06 */}
          <RevealAnimation delay={0.1} direction="left">
            <div className="group/card-img col-span-12 self-start lg:col-span-6">
              <div className="bg-background-12 border-background-12 grid grid-cols-12 items-center gap-y-3 rounded-3xl border p-3.5 md:gap-4 md:p-4">
                <aside className="col-span-12 flex flex-col justify-between space-y-2.5 md:col-span-6">
                  <blockquote className="space-y-1">
                    <h3 className="text-heading-6 line-clamp-2">{services[1]?.title}</h3>
                    <p className="text-tagline-3 text-secondary/60 line-clamp-3">{services[1]?.description}</p>
                  </blockquote>
                  <Link
                    href={`/services/${services[1].slug}`}
                    className="hover:bg-[#2563eb] group bg-secondary relative flex h-8 w-14 items-center justify-center overflow-hidden rounded-[40px] p-2.5 ring-4 ring-white transition-all duration-500 ease-in-out md:h-9 md:w-16 md:p-3">
                    <figure className="relative size-4 items-center justify-center overflow-hidden">
                      <Image
                        src={newArrowWhite}
                        alt="new-arrow"
                        className="absolute inset-0 size-full -translate-x-6 object-cover transition-transform duration-400 ease-in-out group-hover:translate-x-1"
                      />
                      <Image
                        src={newArrowWhite}
                        alt="new-arrow"
                        className="size-full object-cover transition-transform duration-400 ease-in-out group-hover:translate-x-6"
                      />
                    </figure>
                  </Link>
                </aside>
                <figure className="col-span-12 mx-auto aspect-[1672/941] w-full overflow-hidden rounded-lg bg-[#f3f6ff] transition-transform duration-500 ease-in-out group-hover/card-img:scale-[1.03] md:col-span-6 md:rounded-[14px]">
                  <Image
                    src={services[1]?.image}
                    width={1672}
                    height={941}
                    alt={(services[1]?.imgAlt as string) || 'ATS Engine & Resume Builder'}
                    sizes="(max-width: 768px) 100vw, 320px"
                    className="h-full w-full object-contain"
                  />
                </figure>
              </div>
            </div>
          </RevealAnimation>
          {/* service card 07 */}
          <RevealAnimation delay={0.2} direction="right">
            <div className="group/card-img col-span-12 lg:col-span-6">
              <div className="bg-background-12 border-background-12 grid h-full grid-cols-12 gap-y-16 rounded-3xl border p-5 md:gap-6 md:p-8">
                <aside className="col-span-12 flex flex-col justify-between space-y-5 pt-14 md:col-span-6">
                  <blockquote className="space-y-2">
                    <h3 className="text-heading-5 md:text-heading-4 line-clamp-2">{services[3]?.title}</h3>
                    <p className="text-tagline-1 text-secondary/60 line-clamp-4">{services[3]?.description}</p>
                  </blockquote>
                  <Link
                    href={`/services/${services[3].slug}`}
                    className="hover:bg-[#2563eb] group bg-secondary relative flex h-10 w-18 items-center justify-center space-y-5 overflow-hidden rounded-[40px] p-4 ring-8 ring-white transition-all duration-500 ease-in-out md:h-13 md:w-22 md:p-5">
                    <figure className="relative size-6 items-center justify-center overflow-hidden">
                      <Image
                        src={newArrowWhite}
                        alt="new-arrow"
                        className="absolute inset-0 size-full -translate-x-6 object-cover transition-transform duration-400 ease-in-out group-hover:translate-x-1"
                      />
                      <Image
                        src={newArrowWhite}
                        alt="new-arrow"
                        className="size-full object-cover transition-transform duration-400 ease-in-out group-hover:translate-x-6"
                      />
                    </figure>
                  </Link>
                </aside>
                <figure className="col-span-12 mx-auto flex aspect-[4/5] w-full max-w-[340px] items-center justify-center self-center overflow-hidden rounded-xl bg-[#f7f5ff] transition-transform duration-500 ease-in-out group-hover/card-img:scale-[1.03] md:col-span-6 md:rounded-[20px]">
                  <Image
                    src={services[3]?.image}
                    width={1122}
                    height={1402}
                    alt={(services[3]?.imgAlt as string) || 'Live Job Feed & Skill Roadmaps'}
                    sizes="(max-width: 768px) 100vw, 340px"
                    className="h-full w-full object-contain"
                  />
                </figure>
              </div>
            </div>
          </RevealAnimation>
          {/* service card 08 */}
          <RevealAnimation delay={0.1}>
            <div className="group/card-img col-span-12">
              <div className="bg-background-12 border-background-12 grid h-full grid-cols-12 gap-y-6 overflow-hidden rounded-4xl border px-5 pt-8 md:gap-6 md:px-8">
                <aside className="col-span-12 flex flex-col justify-between space-y-5 pt-14 pb-9 md:col-span-5 lg:col-span-4">
                  <blockquote className="space-y-2">
                    <h3 className="text-heading-5 md:text-heading-4 line-clamp-2">{services[2]?.title}</h3>
                    <p className="text-tagline-1 text-secondary/60 line-clamp-4">{services[2]?.description}</p>
                  </blockquote>
                  <Link
                    href={`/services/${services[2].slug}`}
                    className="hover:bg-[#2563eb] group bg-secondary relative flex h-10 w-18 items-center justify-center space-y-5 overflow-hidden rounded-[40px] p-4 ring-8 ring-white transition-all duration-500 ease-in-out md:h-13 md:w-22 md:p-5">
                    <figure className="relative size-6 items-center justify-center overflow-hidden">
                      <Image
                        src={newArrowWhite}
                        alt="new-arrow"
                        className="absolute inset-0 size-full -translate-x-6 object-cover transition-transform duration-400 ease-in-out group-hover:translate-x-1"
                      />
                      <Image
                        src={newArrowWhite}
                        alt="new-arrow"
                        className="size-full object-cover transition-transform duration-400 ease-in-out group-hover:translate-x-6"
                      />
                    </figure>
                  </Link>
                </aside>
                <figure className="col-span-12 mx-auto flex h-[360px] w-full items-center justify-center overflow-hidden rounded-t-2xl border border-b-0 border-stroke-4 bg-[#f7f7f7] px-4 pt-4 sm:h-[400px] md:col-span-7 md:h-[420px] md:rounded-t-[20px] lg:col-span-8">
                  <Image
                    src={services[2]?.image}
                    width={1072}
                    height={1467}
                    alt={(services[2]?.imgAlt as string) || 'Join the Syllabus Community'}
                    sizes="(max-width: 768px) 280px, 320px"
                    className="h-full w-auto max-w-full rounded-t-xl object-contain transition-transform duration-500 ease-in-out group-hover/card-img:scale-[1.03]"
                  />
                </figure>
              </div>
            </div>
          </RevealAnimation>
        </div>
      </div>
    </section>
  );
};

Services.displayName = 'Services';
export default Services;
