/**
 * Syllabus Banner Studio — Shared Promotional Carousel Model & Default Slides.
 * Supports placements across internships, events, mentorship, and homepage.
 */

export type BannerPlacement = 'internships' | 'events' | 'mentorship' | 'homepage';
export type BannerStatus = 'draft' | 'published' | 'scheduled' | 'archived';

export type BannerSlide = {
  id: string;
  title: string; // internal label
  headline: string;
  description: string;
  ctaPrimaryLabel: string;
  ctaPrimaryHref: string;
  ctaSecondaryLabel?: string;
  ctaSecondaryHref?: string;
  placement: BannerPlacement;
  gradient: string;
  order: number;
  status: BannerStatus;
  badge?: string;
  clicks: number;
};

export const DEFAULT_BANNERS: BannerSlide[] = [
  {
    id: 'bn-1',
    title: 'Discover your next opportunity',
    headline: 'Your future starts with the right opportunity.',
    description: 'Discover verified internships, gain real-world experience and build a career that matters.',
    ctaPrimaryLabel: 'Explore internships',
    ctaPrimaryHref: '#internship-listings',
    ctaSecondaryLabel: 'Build your profile',
    ctaSecondaryHref: '/dashboard/student/profile',
    placement: 'internships',
    gradient: 'from-[#075E63] via-[#0D9488] to-[#0f172a]',
    order: 1,
    status: 'published',
    badge: 'Syllabus Internships 2.0',
    clicks: 142,
  },
  {
    id: 'bn-2',
    title: 'Learn from the industry',
    headline: 'Go beyond the classroom.',
    description: 'Work on real projects, learn from professionals and develop industry-ready skills.',
    ctaPrimaryLabel: 'Discover opportunities',
    ctaPrimaryHref: '#internship-listings',
    ctaSecondaryLabel: 'Explore courses',
    ctaSecondaryHref: '/dashboard/student/courses',
    placement: 'internships',
    gradient: 'from-[#0f172a] via-[#075E63] to-[#115e59]',
    order: 2,
    status: 'published',
    badge: 'Hands-on Learning',
    clicks: 98,
  },
  {
    id: 'bn-3',
    title: 'Remote internships',
    headline: 'Great opportunities. No boundaries.',
    description: 'Explore remote internships and collaborate with innovative teams from anywhere.',
    ctaPrimaryLabel: 'Explore remote internships',
    ctaPrimaryHref: '#internship-listings',
    placement: 'internships',
    gradient: 'from-[#0f172a] via-[#1d4ed8] to-[#0D9488]',
    order: 3,
    status: 'published',
    badge: 'Work From Anywhere',
    clicks: 117,
  },
  {
    id: 'bn-4',
    title: 'Career acceleration',
    headline: 'Turn experience into your next big move.',
    description: 'Discover internships offering mentorship, real ownership, and potential full-time offers.',
    ctaPrimaryLabel: 'View career tools',
    ctaPrimaryHref: '/dashboard/student/resume-builder',
    placement: 'internships',
    gradient: 'from-[#075E63] via-[#0f766e] to-[#1e3a8a]',
    order: 4,
    status: 'published',
    badge: 'Career Acceleration',
    clicks: 84,
  },
  {
    id: 'bn-5',
    title: 'Internship drives',
    headline: 'Your next opportunity is approaching.',
    description: 'Discover upcoming internship drives, hackathons, recruitment events and deadlines.',
    ctaPrimaryLabel: 'View events & drives',
    ctaPrimaryHref: '/events',
    placement: 'internships',
    gradient: 'from-[#1e1b4b] via-[#075E63] to-[#0D9488]',
    order: 5,
    status: 'published',
    badge: 'Live Drives & Events',
    clicks: 109,
  },
  {
    id: 'bn-6',
    title: 'Career mentorship',
    headline: 'Get guidance from people who have been there.',
    description: 'Connect with verified mentors for resume reviews, interview preparation and career guidance.',
    ctaPrimaryLabel: 'Find a mentor',
    ctaPrimaryHref: '/mentors',
    placement: 'internships',
    gradient: 'from-[#064e3b] via-[#0D9488] to-[#0284c7]',
    order: 6,
    status: 'published',
    badge: 'Verified Mentorship',
    clicks: 126,
  },
];
