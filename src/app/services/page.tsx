import CTAV1 from '@/components/shared/cta/CTAV1';
import { defaultMetadata } from '@/utils/generateMetaData';
import {
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  Building2,
  CalendarDays,
  Code2,
  FileCheck2,
  FileText,
  IdCard,
  Mic,
  Sparkles,
  Target,
  Users,
} from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  ...defaultMetadata,
  title: 'Services | Syllabus India',
  description: 'Explore every Syllabus platform service: Career ID, AI Resume Builder, ATS Studio, Skill Intelligence, Learn, Test Arena, Code Arena, Interview Studio, Hiring Simulator, Internships, Mentorship, and Events.',
};

type ServiceBlock = {
  title: string;
  tag: string;
  description: string;
  highlights: string[];
  href: string;
  cta: string;
  secondaryHref?: string;
  secondaryCta?: string;
  span: string;
  accent?: 'dark' | 'teal' | 'light';
  icon: typeof IdCard;
};

const SERVICE_BLOCKS: ServiceBlock[] = [
  {
    title: 'Syllabus Career ID',
    tag: 'Identity Layer',
    description: 'One centralized professional identity with unique Syllabus username, customizable cover banners, Skills Passport, projects, field-level privacy, and digital ID card.',
    highlights: ['Unique username check', 'Evidence-labeled skills', 'Opt-in public portfolio', 'Universal Quick Apply'],
    href: '/career-id',
    cta: 'Open Career ID',
    secondaryHref: '/signup',
    secondaryCta: 'Create Account',
    span: 'lg:col-span-7',
    accent: 'dark',
    icon: IdCard,
  },
  {
    title: 'AI Resume Builder',
    tag: '50+ Templates',
    description: 'Build ATS-friendly resumes with live preview, clean typography, A4 & US Letter layouts, and instant DOC/PDF export.',
    highlights: ['Live preview editor', 'Industry sample library', 'DOC & PDF export'],
    href: '/ai-resume-builder',
    cta: 'Build Resume',
    span: 'lg:col-span-5',
    accent: 'light',
    icon: FileText,
  },
  {
    title: 'ATS Studio',
    tag: 'Deterministic Engine',
    description: 'Upload a PDF or Word resume for structured parsing, transparent compatibility scoring, and job-description gap matching.',
    highlights: ['Real text extraction', 'Actionable bullet tips', 'No inflated scores'],
    href: '/ats-checker',
    cta: 'Check My Resume',
    span: 'lg:col-span-4',
    accent: 'light',
    icon: Sparkles,
  },
  {
    title: 'Code Arena · 365-Day Challenge',
    tag: 'Daily Practice',
    description: 'A structured 365-day algorithmic roadmap with multi-language starter code, sandboxed Web Worker sample runner, IST midnight countdown, and streak tracking.',
    highlights: ['365-day curriculum', '5 coding languages', 'Sandboxed JS runner', '₹300/day reward policy'],
    href: '/daily-challenge',
    cta: 'Solve Today',
    secondaryHref: '/compiler',
    secondaryCta: 'Open Compiler',
    span: 'lg:col-span-8',
    accent: 'teal',
    icon: Code2,
  },
  {
    title: 'Test Arena',
    tag: 'Assessments',
    description: 'Role-based, topic-based, and company-style mock tests with timed examination mode, instant practice mode, negative marking, and Smart Revision Notebook.',
    highlights: ['Practice & Exam modes', 'Custom Test Builder', 'Auto-collected wrong Qs'],
    href: '/mock-tests',
    cta: 'Start Mock Test',
    span: 'lg:col-span-6',
    accent: 'light',
    icon: FileCheck2,
  },
  {
    title: 'Hiring Simulator',
    tag: 'End-to-End',
    description: 'Walk through aptitude, technical MCQs, coding challenges, and voice interviews in one multi-stage simulation with a downloadable readiness report.',
    highlights: ['8 career tracks', 'Persistent credit wallet', 'Downloadable report'],
    href: '/hiring-simulator',
    cta: 'Launch Simulator',
    span: 'lg:col-span-6',
    accent: 'light',
    icon: Award,
  },
  {
    title: 'Syllabus Learn & Skill Intelligence',
    tag: 'Learning Paths',
    description: 'Structured courses paired with evidence-based skill gap analysis that connects directly to what your target role requires.',
    highlights: ['Domain learning paths', 'Skill gap roadmap', 'Lesson deep links'],
    href: '/courses',
    cta: 'Explore Courses',
    secondaryHref: '/skill-gap-analyzer',
    secondaryCta: 'Analyze Gaps',
    span: 'lg:col-span-5',
    accent: 'teal',
    icon: BookOpen,
  },
  {
    title: 'AI Interview Studio',
    tag: 'Voice + Rubric',
    description: 'Practice technical and HR interviews aloud with browser speech recognition, rubric-based scoring across 5 dimensions, and actionable feedback.',
    highlights: ['Role & HR modes', 'Voice dictation', '5-dimension rubric'],
    href: '/mock-interview',
    cta: 'Practice Interview',
    span: 'lg:col-span-4',
    accent: 'light',
    icon: Mic,
  },
  {
    title: 'Online Compiler',
    tag: 'Multi-Language',
    description: 'Write, test, and debug code cleanly in a dedicated compiler workspace linked directly to coding challenges.',
    highlights: ['Clean multi-row picker', 'Zero clutter editor', 'Instant test runs'],
    href: '/compiler',
    cta: 'Open Compiler',
    span: 'lg:col-span-3',
    accent: 'light',
    icon: Target,
  },
  {
    title: 'Internship Portal',
    tag: 'Quick Apply',
    description: 'Discover internships across engineering, AI, and business domains with Quick Apply powered by your Syllabus Career ID.',
    highlights: ['Role-clean filtering', 'Hero Banner Studio', 'One-click autofill'],
    href: '/internships',
    cta: 'Browse Internships',
    span: 'lg:col-span-4',
    accent: 'light',
    icon: Briefcase,
  },
  {
    title: 'Verified Mentorship 2.0',
    tag: 'Marketplace',
    description: 'Connect with verified mentors for CV reviews, placement prep, and 1:1 career guidance — backed by an 8-step mentor onboarding portal.',
    highlights: ['Verified badges', 'Free & paid sessions', 'Admin review queue'],
    href: '/mentors',
    cta: 'Find a Mentor',
    secondaryHref: '/mentor/apply',
    secondaryCta: 'Become a Mentor',
    span: 'lg:col-span-4',
    accent: 'light',
    icon: Users,
  },
  {
    title: 'Events & Hackathons',
    tag: 'Live Hub',
    description: 'Discover workshops, hackathons, and competitions with custom event pages, live leaderboards, and verifiable certificate links.',
    highlights: ['Live leaderboards', 'QR-ready passes', 'Certificate verify'],
    href: '/events',
    cta: 'Explore Events',
    span: 'lg:col-span-4',
    accent: 'light',
    icon: CalendarDays,
  },
  {
    title: 'Syllabus for Organizations',
    tag: 'Colleges & Recruiters',
    description: 'Self-service portal for universities, clubs, and companies to launch events, manage registrations, publish leaderboards, and verify talent.',
    highlights: ['Organization workspace', 'Banner Studio CMS', 'Admin Command Centre'],
    href: '/organizations',
    cta: 'Partner With Us',
    secondaryHref: '/dashboard/organization',
    secondaryCta: 'Org Workspace',
    span: 'lg:col-span-12',
    accent: 'dark',
    icon: Building2,
  },
];

export default function ServicesPage() {
  return (
    <main className="bg-[#F8FAFC] text-[#101828]">
      {/* Hero */}
      <section className="pt-32 pb-12 sm:pt-36 lg:pt-44">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-200 bg-teal-50 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#075E63]">
              Syllabus Platform Services
            </span>
            <h1 className="mt-4 text-4xl font-bold tracking-tight text-[#101828] sm:text-5xl">
              Every tool students, colleges, and recruiters need — connected in one place.
            </h1>
            <p className="mt-4 text-base text-slate-600 sm:text-lg">
              From your first Career ID and ATS-checked resume to 365-day coding challenges, mock interviews, mentorship, and verified campus hiring.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/career-id"
                className="inline-flex items-center gap-2 rounded-xl bg-[#075E63] px-6 py-3 text-sm font-bold text-white shadow transition hover:bg-[#064e52]"
              >
                Create Your Career ID <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/dashboard/student"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-bold text-slate-800 transition hover:bg-slate-50"
              >
                Open Student Dashboard
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Varied-Size Bento Services Grid */}
      <section className="pb-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-12">
            {SERVICE_BLOCKS.map((s) => {
              const Icon = s.icon;
              const isDark = s.accent === 'dark';
              const isTeal = s.accent === 'teal';
              const cardCls = isDark
                ? 'bg-gradient-to-br from-[#0B192C] via-[#075E63] to-[#0D9488] text-white border-transparent'
                : isTeal
                  ? 'bg-gradient-to-br from-[#075E63] to-[#0D9488] text-white border-transparent'
                  : 'bg-white text-[#101828] border-slate-200 hover:border-teal-300';
              const tagCls = isDark || isTeal
                ? 'bg-white/15 text-teal-50'
                : 'bg-teal-50 text-[#075E63]';
              const descCls = isDark || isTeal ? 'text-teal-50/90' : 'text-slate-600';
              const chipCls = isDark || isTeal
                ? 'bg-white/12 text-white'
                : 'bg-slate-100 text-slate-700';
              const primaryBtn = isDark || isTeal
                ? 'bg-white text-[#075E63] hover:bg-teal-50'
                : 'bg-[#075E63] text-white hover:bg-[#064e52]';
              const secondaryBtn = isDark || isTeal
                ? 'border-white/30 text-white hover:bg-white/10'
                : 'border-slate-300 text-slate-700 hover:bg-slate-50';

              return (
                <article
                  key={s.title}
                  className={`flex flex-col justify-between rounded-3xl border p-6 shadow-sm transition hover:shadow-md sm:p-7 ${s.span} ${cardCls}`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className={`flex h-11 w-11 items-center justify-center rounded-2xl ${isDark || isTeal ? 'bg-white/15 text-white' : 'bg-teal-50 text-[#0D9488]'}`}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className={`rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider ${tagCls}`}>
                        {s.tag}
                      </span>
                    </div>

                    <h2 className="mt-5 text-2xl font-bold tracking-tight">{s.title}</h2>
                    <p className={`mt-2 max-w-2xl text-sm leading-relaxed ${descCls}`}>{s.description}</p>

                    <div className="mt-4 flex flex-wrap gap-2">
                      {s.highlights.map((h) => (
                        <span key={h} className={`rounded-lg px-2.5 py-1 text-xs font-medium ${chipCls}`}>
                          {h}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-6 flex flex-wrap gap-2.5">
                    <Link
                      href={s.href}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-bold transition ${primaryBtn}`}
                    >
                      {s.cta} <ArrowRight className="h-4 w-4" />
                    </Link>
                    {s.secondaryHref && s.secondaryCta && (
                      <Link
                        href={s.secondaryHref}
                        className={`inline-flex items-center gap-1.5 rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${secondaryBtn}`}
                      >
                        {s.secondaryCta}
                      </Link>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <CTAV1
        className="dark:bg-background-6 bg-white"
        badgeClass="hidden"
        ctaHeading="Turn your skills into verified"
        spanText="opportunities"
        description="Build your Career ID, practice daily, verify your readiness, and apply with confidence across Syllabus India."
        ctaBtnText="Get started free"
      />
    </main>
  );
}
