import {
  Award, BarChart3, Bell, BookOpen, ClipboardCheck, Code2, Flame, CalendarDays, Crown, Gift, History, Map as MapIcon, Handshake, Brain, Briefcase, Building2, CalendarClock, CheckCircle2, Compass, FileBarChart,
  FileText, GraduationCap, LayoutDashboard, Megaphone, PieChart, Radio, ScrollText, ShieldAlert, ShieldCheck,
  Settings, Sparkles, Target, Trophy, UserCog, UserRound, Users, Video, type LucideIcon,
} from 'lucide-react';

export type RoleSlug = 'student' | 'recruiter' | 'placement-officer' | 'hr' | 'admin';

export type NavItem = { label: string; slug: string; icon: LucideIcon; badge?: string };
export type NavGroup = { title: string; items: NavItem[] };

export type RoleConfig = {
  slug: RoleSlug;
  label: string;
  tagline: string;
  user: { name: string; email: string; initials: string };
  icon: LucideIcon;
  nav: NavGroup[];
};

export const ROLES: Record<RoleSlug, RoleConfig> = {
  student: {
    slug: 'student',
    label: 'Student',
    tagline: 'Career workspace',
    user: { name: 'Arjun Mehta', email: 'student@college.edu', initials: 'AM' },
    icon: GraduationCap,
    nav: [
      { title: 'Overview', items: [
        { label: 'Dashboard', slug: '', icon: LayoutDashboard },
        { label: 'Career Hub', slug: 'career-hub', icon: Compass },
        { label: 'Notifications', slug: 'notifications', icon: Bell, badge: '3' },
      ] },
      { title: 'Get hired', items: [
        { label: 'Internship Portal', slug: 'internships', icon: GraduationCap, badge: 'New' },
        { label: 'Browse Jobs', slug: 'jobs', icon: Briefcase },
        { label: 'My Applications', slug: 'applications', icon: FileText },
        { label: 'Interview Schedule', slug: 'interviews', icon: CalendarClock },
        { label: 'Offer Shield', slug: 'offer-shield', icon: ShieldAlert },
      ] },
      { title: 'Explore', items: [
        { label: 'My Activity', slug: 'my-activity', icon: History },
        { label: 'Roadmaps', slug: 'roadmaps', icon: MapIcon },
        { label: 'Competitions', slug: 'competitions', icon: Trophy },
        { label: 'Mentorship', slug: 'mentorship', icon: Handshake },
        { label: 'Events', slug: 'events', icon: CalendarDays },
        { label: 'Leaderboard', slug: 'leaderboard', icon: Crown },
        { label: 'Rewards', slug: 'rewards', icon: Gift },
      ] },
      { title: 'Level up', items: [
        { label: 'ATS Score', slug: 'ats-score', icon: CheckCircle2 },
        { label: 'Resume Builder', slug: 'resume-builder', icon: Award },
        { label: 'Courses', slug: 'courses', icon: BookOpen },
        { label: 'Skill Gap', slug: 'skill-gap', icon: Target },
        { label: 'AI Mock Interview', slug: 'mock-interview', icon: Brain },
        { label: 'Online Compiler', slug: 'compiler', icon: Code2 },
        { label: 'Practice Arena', slug: 'practice', icon: Trophy },
        { label: 'Hiring Simulator', slug: 'hiring-simulator', icon: Target },
        { label: 'Mock Tests', slug: 'mock-test', icon: ClipboardCheck },
        { label: 'Interview Prep', slug: 'interview-prep', icon: Code2 },
        { label: 'Daily Challenge', slug: 'daily-challenge', icon: Flame },
        { label: 'Profile', slug: 'profile', icon: UserRound },
      ] },
    ],
  },
  recruiter: {
    slug: 'recruiter',
    label: 'Recruiter',
    tagline: 'Hiring workspace',
    user: { name: 'Neha Kapoor', email: 'recruiter@techvision.io', initials: 'NK' },
    icon: Briefcase,
    nav: [
      { title: 'Overview', items: [
        { label: 'Dashboard', slug: '', icon: LayoutDashboard },
        { label: 'AI Deep Sourcing', slug: 'ai-sourcing', icon: Sparkles },
      ] },
      { title: 'Hiring', items: [
        { label: 'Post a Job', slug: 'post-job', icon: FileText },
        { label: 'My Listings', slug: 'listings', icon: Briefcase },
        { label: 'Candidate Pipeline', slug: 'pipeline', icon: Users },
        { label: 'Candidate Search', slug: 'candidates', icon: Target },
        { label: 'Interviews', slug: 'interviews', icon: Video },
        { label: 'Company Profile', slug: 'company', icon: Building2 },
      ] },
    ],
  },
  'placement-officer': {
    slug: 'placement-officer',
    label: 'Placement Officer',
    tagline: 'Placement cell',
    user: { name: 'Dr. Meera Iyer', email: 'po@college.edu', initials: 'MI' },
    icon: Building2,
    nav: [
      { title: 'Overview', items: [
        { label: 'Dashboard', slug: '', icon: LayoutDashboard },
        { label: 'Analytics', slug: 'analytics', icon: PieChart },
        { label: 'Reports', slug: 'reports', icon: FileBarChart },
      ] },
      { title: 'Drives', items: [
        { label: 'Create Drive', slug: 'drive-new', icon: Briefcase },
        { label: 'Drive War Room', slug: 'war-room', icon: Radio },
        { label: 'Companies', slug: 'companies', icon: Building2 },
        { label: 'Student Verification', slug: 'students', icon: GraduationCap },
      ] },
      { title: 'Comms & compliance', items: [
        { label: 'Broadcast Center', slug: 'broadcast', icon: Megaphone },
        { label: 'Announcements', slug: 'announcements', icon: Megaphone },
        { label: 'NIRF / NAAC Engine', slug: 'accreditation', icon: Award },
      ] },
    ],
  },
  hr: {
    slug: 'hr',
    label: 'HR Manager',
    tagline: 'Enterprise HR',
    user: { name: 'Rahul Menon', email: 'hr@tcs.com', initials: 'RM' },
    icon: UserCog,
    nav: [
      { title: 'Overview', items: [{ label: 'Dashboard', slug: '', icon: LayoutDashboard }] },
      { title: 'Hiring', items: [
        { label: 'Hiring Pipeline', slug: 'pipeline', icon: Users },
        { label: 'HR Interviews', slug: 'interviews', icon: Video },
        { label: 'Offer Approvals', slug: 'offers', icon: CheckCircle2 },
        { label: 'Offer Integrity', slug: 'offer-integrity', icon: ShieldCheck },
      ] },
    ],
  },
  admin: {
    slug: 'admin',
    label: 'Admin',
    tagline: 'Platform control',
    user: { name: 'Platform Admin', email: 'admin@syllabus.ai', initials: 'PA' },
    icon: ShieldCheck,
    nav: [
      { title: 'Overview', items: [
        { label: 'Dashboard', slug: '', icon: LayoutDashboard },
        { label: 'System Analytics', slug: 'analytics', icon: BarChart3 },
      ] },
      { title: 'Governance', items: [
        { label: 'User Management', slug: 'users', icon: Users },
        { label: 'Role Assignment', slug: 'roles', icon: UserCog },
        { label: 'Question Bank', slug: 'question-bank', icon: ClipboardCheck },
        { label: 'Audit Logs', slug: 'audit-logs', icon: ScrollText },
      ] },
    ],
  },
};

// Every role gets the same Account group: profile and settings.
for (const cfg of Object.values(ROLES)) {
  const items = cfg.nav.flatMap((g) => g.items);
  const account: NavItem[] = [];
  if (!items.some((i) => i.slug === 'profile')) { account.push({ label: 'Profile', slug: 'profile', icon: UserRound }); }
  account.push({ label: 'Settings', slug: 'settings', icon: Settings });
  cfg.nav.push({ title: 'Account', items: account });
}

export const ROLE_ORDER: RoleSlug[] = ['student', 'recruiter', 'placement-officer', 'hr', 'admin'];
export const isRole = (v: string): v is RoleSlug => Object.hasOwn(ROLES, v);
