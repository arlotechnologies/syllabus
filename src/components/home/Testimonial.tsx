import anitaAvatar from '@public/images/testimonials/anita-desai.svg';
import davidAvatar from '@public/images/testimonials/david-chen.svg';
import karanAvatar from '@public/images/testimonials/karan-mehta.svg';
import meeraAvatar from '@public/images/testimonials/meera-nair.svg';
import priyaAvatar from '@public/images/testimonials/priya-sharma.svg';
import rohanAvatar from '@public/images/testimonials/rohan-verma.svg';
import Image, { StaticImageData } from 'next/image';
import Marquee from 'react-fast-marquee';
import RevealAnimation from '../animation/RevealAnimation';

type Testimonial = {
  name: string;
  role: string;
  badge: string;
  badgeClass: string;
  quote: string;
  delay: number;
  avatar: {
    src: StaticImageData | string;
    alt: string;
  };
};

// data
const testimonials: Testimonial[] = [
  {
    name: 'Dr. Anita Desai',
    role: 'Dean of Placements',
    badge: 'College',
    badgeClass: 'bg-purple-50 text-purple-700 border-purple-200/70',
    quote:
      'Syllabus transformed our campus recruitment cycle. We screened 1,400 engineering students in 2 hours instead of 3 weeks, and our offer acceptance rate climbed to 91%.',
    delay: 0.2,
    avatar: {
      src: anitaAvatar,
      alt: "Dr. Anita Desai's avatar",
    },
  },
  {
    name: 'Priya Sharma',
    role: 'Computer Science Senior',
    badge: 'Student',
    badgeClass: 'bg-blue-50 text-blue-700 border-blue-200/70',
    quote:
      "The ATS score engine showed me exactly why my resume was being passed over. I fixed my technical bullets and landed interviews with Google, Cisco and Adobe.",
    delay: 0.3,
    avatar: {
      src: priyaAvatar,
      alt: "Priya Sharma's avatar",
    },
  },
  {
    name: 'David Chen',
    role: 'Talent Acquisition Lead',
    badge: 'Recruiter',
    badgeClass: 'bg-orange-50 text-orange-700 border-orange-200/70',
    quote:
      "The drag-and-drop pipeline and automated interview scheduling cut our recruiting coordinator workload by 80%. It is the gold standard for college hiring.",
    delay: 0.4,
    avatar: {
      src: davidAvatar,
      alt: "David Chen's avatar",
    },
  },
  {
    name: 'Rohan Verma',
    role: 'Electronics Senior',
    badge: 'Student',
    badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200/70',
    quote:
      'The AI mock interviewer gave me honest feedback on every answer. By the time the HR round came, I had already practised all the common questions.',
    delay: 0.1,
    avatar: {
      src: rohanAvatar,
      alt: "Rohan Verma's avatar",
    },
  },
  {
    name: 'Meera Nair',
    role: 'Placement Coordinator',
    badge: 'Placement Cell',
    badgeClass: 'bg-teal-50 text-teal-700 border-teal-200/70',
    quote:
      "One-click NAAC and NIRF reports used to take our placement cell weeks. With Syllabus the data is always ready and always accurate.",
    delay: 0.2,
    avatar: {
      src: meeraAvatar,
      alt: "Meera Nair's avatar",
    },
  },
  {
    name: 'Karan Mehta',
    role: 'HR Verification Lead',
    badge: 'Recruiter',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
    quote:
      'Offer verification and the integrity checks gave our HR team confidence that every offer letter was genuine before onboarding.',
    delay: 0.3,
    avatar: {
      src: karanAvatar,
      alt: "Karan Mehta's avatar",
    },
  },
];

const Testimonial = () => {
  return (
    <section
      className="pt-14 pb-20 sm:pt-16 sm:pb-24 md:pt-24 md:pb-24 2xl:pt-28 2xl:pb-44"
      aria-label="Customer testimonials">
      <div className="main-container">
        <div className="mb-14 text-center md:mb-[70px]">
          <RevealAnimation delay={0.1}>
            <span className="badge badge-green-v2 mb-3.5 md:mb-5">Testimonials</span>
          </RevealAnimation>
          <RevealAnimation delay={0.2}>
            <h2 className="xl:mx-auto xl:max-w-[906px]">Hear from the students, colleges and recruiters using Syllabus.</h2>
          </RevealAnimation>
        </div>
      </div>
      <div className="relative overflow-hidden">
        <div className="pointer-events-none absolute top-0 left-0 z-10 h-full w-[8%] bg-gradient-to-r from-white to-transparent md:w-[12%]" />
        <div className="pointer-events-none absolute top-0 right-0 z-10 h-full w-[8%] bg-gradient-to-l from-white to-transparent md:w-[12%]" />
        <Marquee autoFill pauseOnHover speed={34}>
          <div className="flex items-stretch py-2">
            {testimonials.map((t) => (
              <article
                key={t.name}
                className="border-stroke-1 mr-6 flex min-h-[260px] w-[340px] shrink-0 flex-col justify-between rounded-[20px] border bg-white p-6 sm:w-[400px] sm:p-8">
                <div>
                  <div className="flex items-center justify-between pb-5">
                    <figure className="flex items-center gap-1" aria-label="5 star rating">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <svg
                          key={i + 1}
                          xmlns="http://www.w3.org/2000/svg"
                          className="size-[15px]"
                          width={16}
                          height={16}
                          viewBox="0 0 16 16"
                          fill="none">
                          <path
                            d="M7.25672 0.486272C7.53172 -0.162091 8.46832 -0.162091 8.74332 0.486274L10.3663 4.31303C10.4823 4.58637 10.7445 4.77313 11.0454 4.79678L15.2582 5.12799C15.9719 5.18411 16.2614 6.05763 15.7175 6.51446L12.5079 9.2107C12.2786 9.40331 12.1784 9.70552 12.2485 9.99343L13.2291 14.0249C13.3952 14.7079 12.6375 15.2478 12.0264 14.8818L8.41965 12.7214C8.16202 12.5671 7.83802 12.5671 7.5804 12.7214L3.9736 14.8818C3.3625 15.2478 2.60477 14.7079 2.77091 14.0249L3.75155 9.99343C3.82159 9.70552 3.72147 9.40331 3.49221 9.2107L0.28245 6.51446C-0.261375 6.05763 0.0280544 5.18411 0.741835 5.12799L4.9547 4.79678C5.25561 4.77313 5.51774 4.58637 5.63367 4.31303L7.25672 0.486272Z"
                            fill="#2563EB"
                          />
                        </svg>
                      ))}
                    </figure>

                    <span className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${t.badgeClass}`}>
                      {t.badge}
                    </span>
                  </div>

                  <p className="pb-6">{t.quote}</p>
                </div>

                <figure className="flex items-center gap-3">
                  <Image
                    src={t.avatar.src}
                    className="size-11 shrink-0 rounded-full object-cover object-center shadow-xs"
                    alt={t.avatar.alt}
                    width={44}
                    height={44}
                    loading="lazy"
                  />
                  <div>
                    <h3 className="text-tagline-1 leading-[1.35] font-semibold sm:text-lg">{t.name}</h3>
                    <p className="text-tagline-3 text-secondary/60">{t.role}</p>
                  </div>
                </figure>
              </article>
            ))}
          </div>
        </Marquee>
      </div>
    </section>
  );
};

Testimonial.displayName = 'Testimonial';
export default Testimonial;
