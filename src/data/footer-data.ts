import { FooterData } from '@/interface';

export const footerLinks: FooterData[] = [
  {
    title: 'Platform',
    links: [
      { label: 'Syllabus AI', href: '/ai' },
      { label: 'Career ID', href: '/career-id' },
      { label: 'Student Network', href: '/students' },
      { label: 'AI Resume Builder', href: '/ai-resume-builder' },
      { label: 'ATS Studio', href: '/ats-checker' },
      { label: 'Skill Intelligence', href: '/skill-gap-analyzer' },
      { label: 'Online Compiler', href: '/compiler' },
    ],
  },
  {
    title: 'Practice & Careers',
    links: [
      { label: 'Syllabus Learn', href: '/courses' },
      { label: 'Test Arena', href: '/mock-tests' },
      { label: 'Code Arena (365-Day)', href: '/daily-challenge' },
      { label: 'Interview Studio', href: '/mock-interview' },
      { label: 'Hiring Simulator', href: '/hiring-simulator' },
      { label: 'Internship Portal', href: '/internships' },
      { label: 'Events & Hackathons', href: '/events' },
    ],
  },
  {
    title: 'Company & Support',
    links: [
      { label: 'For Organizations', href: '/organizations' },
      { label: 'Mentorship Marketplace', href: '/mentors' },
      { label: 'Blog & Guides', href: '/blog' },
      { label: 'Join Our Team', href: '/team' },
      { label: 'About Us', href: '/about' },
      { label: 'Documentation', href: '/documentation' },
      { label: 'Privacy Policy', href: '/privacy-policy' },
      { label: 'Terms & Conditions', href: '/terms-conditions' },
    ],
  },
];
