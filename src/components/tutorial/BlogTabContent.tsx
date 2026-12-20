'use client';
import { useTab } from '@/context/TabContext';
import blog1 from '@public/images/blogs/campus-placement-preparation-guide.jpg';
import blog2 from '@public/images/blogs/what-is-an-online-compiler.jpg';
import blog3 from '@public/images/blogs/ats-friendly-resume-for-freshers.jpg';
import blog4 from '@public/images/blogs/artificial-intelligence-in-education.jpg';
import blog5 from '@public/images/blogs/dsa-roadmap-for-beginners.jpg';
import blog6 from '@public/images/blogs/full-stack-developer-roadmap.jpg';
import Image from 'next/image';
import RevealAnimation from '../animation/RevealAnimation';
import LinkButton from '../ui/button/Button';

const tutorials = [
  {
    id: 1,
    title: 'First-Year to Final-Year Placement Prep',
    subtitle: 'Follow a realistic year-wise campus placement roadmap covering coding, aptitude, projects, and interviews.',
    meta: 'Beginner Guide',
    readTime: '6 min read',
    tag: 'Placements',
    href: '/blog/campus-placement-preparation-guide',
    image: blog1,
  },
  {
    id: 2,
    title: 'Write & Debug Code in the Online Compiler',
    subtitle: 'Run programs across 35+ languages with custom test cases and browser execution.',
    meta: 'Hands-on Lab',
    readTime: '5 min read',
    tag: 'Coding',
    href: '/compiler',
    image: blog2,
  },
  {
    id: 3,
    title: 'Build an ATS-Friendly Fresher Resume',
    subtitle: 'Structure headings, quantify project outcomes, and verify readability before applying.',
    meta: 'Step-by-step',
    readTime: '6 min read',
    tag: 'Resumes',
    href: '/ai-resume-builder',
    image: blog3,
  },
  {
    id: 4,
    title: 'Using Syllabus AI (10 Sarvam-105B Agents)',
    subtitle: 'Sign in to study faster, review code, prepare mock interviews, and explore multilingual tutoring.',
    meta: 'AI Workspace',
    readTime: '5 min read',
    tag: 'AI Tools',
    href: '/ai',
    image: blog4,
  },
  {
    id: 5,
    title: 'Data Structures & Algorithms Roadmap',
    subtitle: 'Master arrays, linked lists, trees, graphs, and dynamic programming in a practical sequence.',
    meta: 'Core CS',
    readTime: '7 min read',
    tag: 'Coding',
    href: '/blog/dsa-roadmap-for-beginners',
    image: blog5,
  },
  {
    id: 6,
    title: 'Launch Campus Events & Organizations Portal',
    subtitle: 'Host hackathons, manage registrations, publish leaderboards, and verify certificates with Syllabus.',
    meta: 'For Colleges',
    readTime: '6 min read',
    tag: 'Colleges',
    href: '/organizations',
    image: blog6,
  },
];

const BlogTabContent = () => {
  const { currentIndex: activeTab } = useTab();

  const tagMap: Record<number, string> = {
    1: 'Placements',
    2: 'Coding',
    3: 'AI Tools',
    4: 'Resumes',
    5: 'Colleges',
  };

  const filtered = activeTab === 0 ? tutorials : tutorials.filter((item) => item.tag === tagMap[activeTab]);

  return (
    <div className="mt-20 grid grid-cols-12 gap-y-6 sm:gap-5 md:gap-8">
      {filtered.map((item, index) => (
        <RevealAnimation key={item.id} delay={0.1 + index * 0.06}>
          <div className="col-span-12 sm:col-span-6 lg:col-span-4">
            <article className="dark:bg-background-5 border-stroke-4 dark:border-stroke-5 mx-auto flex h-full max-w-[500px] flex-col overflow-hidden rounded-[20px] border bg-white md:mx-0 md:max-w-full">
              <figure className="aspect-[16/9] overflow-hidden">
                <Image src={item.image} alt={item.title} loading="lazy" className="h-full w-full object-cover" />
              </figure>
              <div className="flex flex-1 flex-col justify-between space-y-6 p-6">
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="badge badge-cyan">{item.tag}</span>
                    <span className="text-tagline-3 text-secondary/70 dark:text-accent/70 whitespace-nowrap font-normal">
                      {item.readTime}
                    </span>
                    <span className="text-tagline-3 text-secondary/60 dark:text-accent/60 whitespace-nowrap font-normal">
                      · {item.meta}
                    </span>
                  </div>
                  <div className="space-y-2">
                    <p className="xl:text-heading-5 text-heading-6 text-secondary dark:text-accent">{item.title}</p>
                    <p className="line-clamp-2 text-sm text-secondary/70 dark:text-accent/70">{item.subtitle}</p>
                  </div>
                </div>
                <div>
                  <LinkButton href={item.href} btnClass="btn-md-v2 btn-v2-white group-hover/btn-v2:btn-primary-v2">
                    Open guide
                  </LinkButton>
                </div>
              </div>
            </article>
          </div>
        </RevealAnimation>
      ))}
    </div>
  );
};

export default BlogTabContent;
