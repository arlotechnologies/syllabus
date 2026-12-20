import resumeShowcaseImg from '@public/images/Craft a Resume That Gets You Hired.png';
import {
  FileUp,
  Layers,
  LayoutTemplate,
  Printer,
  Target,
  Wand2,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import RevealAnimation from '../animation/RevealAnimation';

const HIGHLIGHTS = [
  {
    icon: LayoutTemplate,
    title: '5 ATS-Ready Templates',
    desc: 'Switch instantly between Modern, Classic, Compact, Split, and Bold layouts with custom accent colors.',
  },
  {
    icon: Target,
    title: 'Explainable ATS Match Score',
    desc: 'Paste any job description to see keyword match %, missing skills, and exact fixes before you apply.',
  },
  {
    icon: Wand2,
    title: 'Bullet Impact Analyzer',
    desc: 'Detects passive phrasing and missing metrics, helping you rewrite bullets with measurable results.',
  },
  {
    icon: Layers,
    title: 'Modular Section Control',
    desc: 'Reorder, hide, or add custom sections like Open Source, Publications, Leadership, and Awards.',
  },
  {
    icon: FileUp,
    title: 'Import Existing Resumes',
    desc: 'Upload your current PDF, DOCX, or TXT resume to auto-populate fields and keep everything synced.',
  },
  {
    icon: Printer,
    title: '1-Page Fit & PDF Export',
    desc: 'Real-time A4 page-fit detection ensures clean, single-page formatting ready for instant PDF print.',
  },
];

const ResumeBuilderSection = () => {
  return (
    <section className="max-[1920px]:px-5 py-10 md:py-14">
      <div className="relative mx-auto max-w-[1600px] overflow-hidden rounded-3xl border border-blue-100 bg-gradient-to-br from-[#eff6ff] via-white to-[#f8fafc] px-5 py-14 md:px-10 md:py-20 xl:rounded-4xl">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-24 -right-24 size-96 rounded-full bg-blue-500/10 blur-3xl"
        />
        <div className="main-container relative space-y-12">
          {/* Header (no tag, matching site typography) */}
          <div className="mx-auto max-w-[760px] space-y-3 text-center">
            <RevealAnimation delay={0.1}>
              <h2>Build an ATS-beating resume in minutes.</h2>
            </RevealAnimation>
            <RevealAnimation delay={0.2}>
              <p className="mx-auto max-w-[620px]">
                Design, score, and tailor your resume with live A4 preview, instant job-description matching, and one-click PDF export—synced directly to your Syllabus profile.
              </p>
            </RevealAnimation>
          </div>

          {/* Full-width 16:9 Resume Showcase Image */}
          <RevealAnimation delay={0.2}>
            <figure className="mx-auto max-w-[1160px] overflow-hidden rounded-3xl border border-blue-100 bg-white p-2.5 shadow-[0_20px_50px_rgba(37,99,235,0.10)] sm:p-3">
              <Image
                src={resumeShowcaseImg}
                alt="Craft a Resume That Gets You Hired — Syllabus Resume Studio"
                sizes="(max-width: 1200px) 100vw, 1160px"
                className="h-auto w-full rounded-2xl"
              />
            </figure>
          </RevealAnimation>

          {/* Feature Grid */}
          <div className="space-y-8">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {HIGHLIGHTS.map(({ icon: Icon, title, desc }, i) => (
                <RevealAnimation key={title} delay={0.1 + i * 0.05}>
                  <div className="group h-full rounded-2xl border border-stroke-4 bg-white p-5 shadow-1 transition-all duration-300 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-2">
                    <span className="mb-3 inline-flex size-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 transition-colors group-hover:bg-blue-600 group-hover:text-white">
                      <Icon className="size-5" />
                    </span>
                    <h3 className="text-heading-6 text-secondary font-medium">{title}</h3>
                    <p className="text-tagline-2 mt-1 text-secondary/70">{desc}</p>
                  </div>
                </RevealAnimation>
              ))}
            </div>

            {/* Action Buttons */}
            <RevealAnimation delay={0.35}>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                <Link
                  href="/dashboard/student/resume-builder"
                  className="btn btn-lg btn-primary">
                  <span>Open Resume Builder</span>
                </Link>
                <Link
                  href="/dashboard/student/ats-score"
                  className="btn btn-lg btn-white-v2 hover:border-blue-400 hover:text-blue-700">
                  <span>Check ATS Score</span>
                </Link>
              </div>
            </RevealAnimation>
          </div>
        </div>
      </div>
    </section>
  );
};

ResumeBuilderSection.displayName = 'ResumeBuilderSection';
export default ResumeBuilderSection;
