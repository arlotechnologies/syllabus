import { MobileMenuGroup } from '@/components/shared/mobile-menu/MobileMenu';
import { FooterOneData } from '@/interface';

export const mobileMenuData: MobileMenuGroup[] = [
  {
    id: 'platform',
    title: 'Platform',
    submenu: [
      { id: 'career-id', label: 'Career ID', href: '/career-id' },
      { id: 'students', label: 'Student Network', href: '/students' },
      { id: 'ai-resume-builder', label: 'AI Resume Builder', href: '/ai-resume-builder' },
      { id: 'ats-checker', label: 'ATS Studio', href: '/ats-checker' },
      { id: 'skill-gap-analyzer', label: 'Skill Intelligence', href: '/skill-gap-analyzer' },
      { id: 'courses', label: 'Syllabus Learn', href: '/courses' },
      { id: 'mock-tests', label: 'Test Arena', href: '/mock-tests' },
      { id: 'daily-challenge', label: 'Code Arena (365-Day)', href: '/daily-challenge' },
      { id: 'mock-interview', label: 'Interview Studio', href: '/mock-interview' },
      { id: 'hiring-simulator', label: 'Hiring Simulator', href: '/hiring-simulator' },
      { id: 'internships', label: 'Internship Portal', href: '/internships' },
      { id: 'startup-map', label: 'Startup Map', href: '/startup-map' },
      { id: 'mentors', label: 'Mentorship Marketplace', href: '/mentors' },
      { id: 'events', label: 'Events & Hackathons', href: '/events' },
      { id: 'organizations', label: 'For Organizations', href: '/organizations' },
    ],
  },

  {
    id: 'resources',
    title: 'Resources',
    submenu: [
      { id: 'syllabus-ai', label: 'Syllabus AI', href: '/ai' },
      { id: 'compiler', label: 'Online Compiler', href: '/compiler' },
      { id: 'blog', label: 'Blog & Career Guides', href: '/blog' },
      { id: 'documentation', label: 'Documentation', href: '/documentation' },
      { id: 'tutorial', label: 'Tutorials', href: '/tutorial' },
      { id: 'success-stories', label: 'Success Stories', href: '/success-stories' },
      { id: 'faq', label: 'FAQ', href: '/faq' },
      { id: 'support', label: 'Support', href: '/support' },
      { id: 'contact', label: 'Contact Us', href: '/contact-us' },
    ],
  },

  {
    id: 'company',
    title: 'Company',
    submenu: [
      { id: 'about-us', label: 'About Us', href: '/about' },
      { id: 'team', label: 'Join Our Team', href: '/team' },
      { id: 'career', label: 'Career', href: '/career' },
      { id: 'services', label: 'Services', href: '/services' },
      { id: 'features', label: 'Features', href: '/features' },
      { id: 'why-choose-us', label: 'Why Choose Us', href: '/why-choose-us' },
      { id: 'security', label: 'Security', href: '/security' },
      { id: 'pricing', label: 'Pricing', href: '/pricing' },
    ],
  },

  {
    id: 'account-legal',
    title: 'Account & Legal',
    submenu: [
      { id: 'login', label: 'Login', href: '/login' },
      { id: 'create-account', label: 'Create Account', href: '/signup' },
      { id: 'student-dashboard', label: 'Student Dashboard', href: '/dashboard/student' },
      { id: 'terms-conditions', label: 'Terms & Conditions', href: '/terms-conditions' },
      { id: 'privacy-policy', label: 'Privacy Policy', href: '/privacy-policy' },
      { id: 'refund-policy', label: 'Refund Policy', href: '/refund-policy' },
      { id: 'gdpr', label: 'GDPR', href: '/gdpr' },
    ],
  },
];

export const footerData: FooterOneData[] = [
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
    title: 'Practice & Hiring',
    links: [
      { label: 'Syllabus Learn', href: '/courses' },
      { label: 'Test Arena', href: '/mock-tests' },
      { label: 'Code Arena (365-Day)', href: '/daily-challenge' },
      { label: 'Interview Studio', href: '/mock-interview' },
      { label: 'Hiring Simulator', href: '/hiring-simulator' },
      { label: 'Internship Portal', href: '/internships' },
      { label: 'Startup Map', href: '/startup-map' },
      { label: 'Events & Mentors', href: '/events' },
    ],
  },
  {
    title: 'Company & Legal',
    links: [
      { label: 'For Organizations', href: '/organizations' },
      { label: 'Blog & Guides', href: '/blog' },
      { label: 'Join Our Team', href: '/team' },
      { label: 'About Us', href: '/about' },
      { label: 'Documentation', href: '/documentation' },
      { label: 'Contact Us', href: '/contact-us' },
      { label: 'Privacy Policy', href: '/privacy-policy' },
      { label: 'Terms & Conditions', href: '/terms-conditions' },
    ],
  },
];
