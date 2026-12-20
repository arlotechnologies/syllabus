'use client';

import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';

type OrgSlide = {
  id: string;
  tag: string;
  headline: string;
  desc: string;
  ctaLabel: string;
  ctaHref: string;
  gradient: string;
};

const ORG_SLIDES: OrgSlide[] = [
  {
    id: 'hackathons',
    tag: 'Hackathons',
    headline: 'Build the next generation of innovators.',
    desc: 'Launch multi-track hackathons with team codes, problem statements, Judge Studio rubrics, and live projector leaderboards.',
    ctaLabel: 'Launch a hackathon',
    ctaHref: '#org-workspace',
    gradient: 'from-[#075E63] via-[#0D9488] to-[#0f172a]',
  },
  {
    id: 'workshops',
    tag: 'Workshops',
    headline: 'Turn knowledge into experience.',
    desc: 'Host hands-on technical workshops with QR attendance check-in, learning resources, and instant verifiable certificates.',
    ctaLabel: 'Create a workshop',
    ctaHref: '#org-workspace',
    gradient: 'from-[#0f172a] via-[#075E63] to-[#0284c7]',
  },
  {
    id: 'conferences',
    tag: 'Conferences',
    headline: 'Bring brilliant minds together.',
    desc: 'Publish custom multi-day conference websites with speaker cards, agendas, tracks, and responsive mobile registration.',
    ctaLabel: 'Explore templates',
    ctaHref: '#org-templates',
    gradient: 'from-[#1e1b4b] via-[#075E63] to-[#0D9488]',
  },
  {
    id: 'drives',
    tag: 'Recruitment drives',
    headline: 'Connect directly with emerging talent.',
    desc: 'Run campus hiring drives powered by Syllabus Career ID auto-fill, verified resumes, and eligibility-aware screening.',
    ctaLabel: 'Host a drive',
    ctaHref: '#org-workspace',
    gradient: 'from-[#064e3b] via-[#0f766e] to-[#1e3a8a]',
  },
  {
    id: 'competitions',
    tag: 'Competitions',
    headline: 'Create unforgettable challenges.',
    desc: 'Configure multi-round competitions, real-time score revisions, leaderboard freezing, and global achievement rankings.',
    ctaLabel: 'View leaderboards',
    ctaHref: '/events/leaderboards',
    gradient: 'from-[#0f172a] via-[#1d4ed8] to-[#0D9488]',
  },
  {
    id: 'communities',
    tag: 'Communities',
    headline: 'Build communities that grow together.',
    desc: 'Give every verified club, college, and professional community a branded profile, followers, and automated event alerts.',
    ctaLabel: 'Register organization',
    ctaHref: '#org-workspace',
    gradient: 'from-[#075E63] via-[#0D9488] to-[#155e75]',
  },
];

export default function OrgHeroCarousel() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const next = useCallback(() => setIndex((i) => (i + 1) % ORG_SLIDES.length), []);
  const prev = useCallback(() => setIndex((i) => (i - 1 + ORG_SLIDES.length) % ORG_SLIDES.length), []);

  useEffect(() => {
    if (paused) { return; }
    const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) { return; }
    const id = window.setInterval(next, 7000);
    return () => window.clearInterval(id);
  }, [paused, next]);

  const cur = ORG_SLIDES[index];

  return (
    <section
      aria-label="Organization event management use cases"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className={`relative overflow-hidden rounded-3xl bg-gradient-to-br text-white shadow-lg transition-all duration-700 ${cur.gradient}`}>
      <div aria-hidden="true" className="pointer-events-none absolute -top-20 -right-20 size-72 rounded-full bg-[#2DD4BF]/20 blur-3xl" />
      <div className="relative z-10 flex min-h-[260px] flex-col justify-between p-6 md:min-h-[300px] md:p-10">
        <div className="max-w-2xl space-y-3">
          <span className="inline-flex rounded-full border border-white/25 bg-white/15 px-3 py-1 text-xs font-semibold text-[#CCFBF1]">
            {cur.tag}
          </span>
          <h2 className="text-2xl font-bold tracking-tight text-white md:text-4xl">{cur.headline}</h2>
          <p className="max-w-xl text-sm leading-relaxed text-white/85">{cur.desc}</p>
          <div className="pt-2">
            <Link
              href={cur.ctaHref}
              className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-[#075E63] transition hover:bg-[#CCFBF1]">
              {cur.ctaLabel} <ArrowRight className="size-3.5" />
            </Link>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2" role="tablist" aria-label="Use case slides">
            {ORG_SLIDES.map((s, i) => (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={i === index}
                aria-label={`Slide ${i + 1}: ${s.tag}`}
                onClick={() => setIndex(i)}
                className={`h-2 cursor-pointer rounded-full transition-all ${
                  i === index ? 'w-8 bg-[#2DD4BF]' : 'w-2 bg-white/40 hover:bg-white/70'
                }`}
              />
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label={paused ? 'Resume auto-play' : 'Pause auto-play'}
              onClick={() => setPaused((p) => !p)}
              className="flex size-8 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-black/20 text-white hover:bg-black/35">
              {paused ? <Play className="size-3.5" /> : <Pause className="size-3.5" />}
            </button>
            <button
              type="button"
              aria-label="Previous slide"
              onClick={prev}
              className="flex size-8 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-black/20 text-white hover:bg-black/35">
              <ChevronLeft className="size-4" />
            </button>
            <button
              type="button"
              aria-label="Next slide"
              onClick={next}
              className="flex size-8 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-black/20 text-white hover:bg-black/35">
              <ChevronRight className="size-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
