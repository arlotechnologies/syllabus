import gradient27 from '@public/images/ns-img-515.png';
import Image from 'next/image';
import Link from 'next/link';
import RevealAnimation from '../animation/RevealAnimation';

const DOC_SECTIONS = [
  {
    title: 'Getting started',
    description: 'Set up your Syllabus account, Career ID, and role workspace.',
    links: [
      { label: 'Create your free Syllabus account', href: '/signup' },
      { label: 'Set up your Syllabus Career ID', href: '/career-id' },
      { label: 'Publish to the Student Network', href: '/students' },
      { label: 'Sign in to Student, Recruiter, or College portals', href: '/login' },
      { label: 'Explore all platform features', href: '/features' },
    ],
  },
  {
    title: 'Resume, ATS & Career tools',
    description: 'Build ATS-friendly resumes, match job descriptions, and close skill gaps.',
    links: [
      { label: 'AI Resume Builder & templates', href: '/ai-resume-builder' },
      { label: 'Free ATS Resume Checker & optimization', href: '/ats-checker' },
      { label: 'Skill Gap Analyzer & role roadmaps', href: '/skill-gap-analyzer' },
      { label: 'Internship Portal & Quick Apply', href: '/internships' },
      { label: 'Browse live Startup Map', href: '/startup-map' },
    ],
  },
  {
    title: 'Learning, Coding & Practice',
    description: 'Practise algorithms, run code in 35+ languages, and rehearse interviews.',
    links: [
      { label: 'Online Compiler (35+ languages)', href: '/compiler' },
      { label: 'Syllabus Learn & structured courses', href: '/courses' },
      { label: 'Code Arena — 365-Day Daily Challenge', href: '/daily-challenge' },
      { label: 'Test Arena — timed aptitude & tech mocks', href: '/mock-tests' },
      { label: 'AI Mock Interview Studio', href: '/mock-interview' },
      { label: 'Multi-round Hiring Simulator', href: '/hiring-simulator' },
    ],
  },
  {
    title: 'Syllabus AI & Community',
    description: 'Use multilingual AI agents, verified mentorship, and campus events.',
    links: [
      { label: 'Syllabus AI (10 Sarvam-105B agents, login required)', href: '/ai' },
      { label: 'Verified Mentorship Marketplace', href: '/mentors' },
      { label: 'Events, Hackathons & Leaderboards', href: '/events' },
      { label: 'Syllabus for Organizations & Colleges', href: '/organizations' },
      { label: '20 SEO Career & Coding Guides', href: '/blog' },
    ],
  },
  {
    title: 'Security, Privacy & Support',
    description: 'Learn how Syllabus protects user profiles, data privacy, and offer integrity.',
    links: [
      { label: 'Platform security & encryption practices', href: '/security' },
      { label: 'Privacy policy & opt-in visibility', href: '/privacy-policy' },
      { label: 'GDPR & data deletion controls', href: '/gdpr' },
      { label: 'Frequently asked questions', href: '/faq' },
      { label: 'Contact support team', href: '/contact-us' },
    ],
  },
];

const DocsContent = () => {
  return (
    <section className="pt-32 pb-24 sm:pt-36 md:pt-42 xl:pt-[180px]">
      <div className="main-container mb-[60px]">
        <RevealAnimation delay={0.1}>
          <div className="mx-auto max-w-[760px] space-y-3 text-center">
            <span className="badge badge-cyan mb-2">Documentation</span>
            <h2>Syllabus India Platform Documentation</h2>
            <p>
              Step-by-step guides and direct links to every tool inside Syllabus — from Career ID and Resume Studio to Online Compiler, Syllabus AI, and Placement Analytics.
            </p>
          </div>
        </RevealAnimation>
      </div>
      <div className="main-container">
        <div className="documentation space-y-12">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            {DOC_SECTIONS.slice(0, 2).map((sec, idx) => (
              <RevealAnimation key={sec.title} delay={0.2 + idx * 0.1}>
                <div className="bg-background-2 dark:bg-background-6 relative z-10 h-full space-y-4 overflow-hidden rounded-[20px] px-8 py-10 md:px-[42px] md:py-12">
                  <div className="pointer-events-none absolute -top-[110%] -right-[90%] -z-10 size-[600px] -rotate-[138deg] select-none opacity-60">
                    <Image src={gradient27} alt="" aria-hidden="true" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-heading-5 font-medium">{sec.title}</h3>
                    <p className="text-tagline-2 text-secondary/70 dark:text-accent/70">{sec.description}</p>
                  </div>
                  <ul className="text-tagline-1 text-secondary/75 dark:text-accent/75 space-y-3 font-normal">
                    {sec.links.map((item) => (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          className="transition-colors hover:text-[#2563eb] hover:underline dark:hover:text-blue-400">
                          {item.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </RevealAnimation>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
            {DOC_SECTIONS.slice(2).map((sec, idx) => (
              <RevealAnimation key={sec.title} delay={0.3 + idx * 0.08}>
                <div className="border-stroke-1 dark:border-stroke-7 space-y-4 rounded-[20px] border bg-white p-7 dark:bg-background-6">
                  <div className="space-y-1.5">
                    <h3 className="text-heading-6 font-medium">{sec.title}</h3>
                    <p className="text-tagline-2 text-secondary/70 dark:text-accent/70">{sec.description}</p>
                  </div>
                  <ul className="text-tagline-2 text-secondary/75 dark:text-accent/75 space-y-2.5 font-normal">
                    {sec.links.map((item) => (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          className="transition-colors hover:text-[#2563eb] hover:underline dark:hover:text-blue-400">
                          {item.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </RevealAnimation>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default DocsContent;
