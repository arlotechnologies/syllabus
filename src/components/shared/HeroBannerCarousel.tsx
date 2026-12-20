'use client';

import { DEFAULT_BANNERS, type BannerPlacement, type BannerSlide } from '@/lib/bannerStudio';
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';

export default function HeroBannerCarousel({ placement = 'internships' }: { placement?: BannerPlacement }) {
  const [slides, setSlides] = useState<BannerSlide[]>(
    DEFAULT_BANNERS.filter((b) => b.placement === placement && b.status === 'published'),
  );
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    let active = true;
    fetch(`/api/banners?placement=${encodeURIComponent(placement)}`, { cache: 'no-store' })
      .then((r) => r.json())
      .then((d: { banners?: BannerSlide[] }) => {
        if (active && d.banners?.length) {
          setSlides(d.banners);
          setIndex(0);
        }
      })
      .catch(() => undefined);
    return () => { active = false; };
  }, [placement]);

  const next = useCallback(() => {
    setIndex((i) => (slides.length ? (i + 1) % slides.length : 0));
  }, [slides.length]);

  const prev = useCallback(() => {
    setIndex((i) => (slides.length ? (i - 1 + slides.length) % slides.length : 0));
  }, [slides.length]);

  useEffect(() => {
    if (paused || slides.length <= 1) { return; }
    const prefersReduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) { return; }
    const id = window.setInterval(next, 7000);
    return () => window.clearInterval(id);
  }, [paused, slides.length, next]);

  const trackClick = (id: string) => {
    void fetch('/api/banners', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, click: true }),
    }).catch(() => undefined);
  };

  if (!slides.length) { return null; }
  const cur = slides[index % slides.length];

  return (
    <section
      aria-label="Featured opportunities carousel"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className={`relative mb-8 min-h-[320px] overflow-hidden rounded-3xl bg-gradient-to-br text-white shadow-xl transition-all duration-700 md:min-h-[380px] ${cur.gradient}`}>
      {/* Subtle decorative teal/aqua highlights */}
      <div aria-hidden="true" className="pointer-events-none absolute -top-24 -right-24 size-80 rounded-full bg-[#2DD4BF]/20 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 left-1/3 size-72 rounded-full bg-white/10 blur-3xl" />

      <div className="relative z-10 flex min-h-[320px] flex-col justify-between p-6 md:min-h-[380px] md:p-10 lg:p-12">
        <div className="max-w-2xl space-y-4">
          {cur.badge && (
            <span className="inline-flex items-center rounded-full border border-white/25 bg-white/15 px-3.5 py-1 text-xs font-semibold tracking-wide text-[#CCFBF1] backdrop-blur-xs">
              {cur.badge}
            </span>
          )}
          <h1 className="text-3xl font-bold tracking-tight text-white md:text-4xl lg:text-5xl">
            {cur.headline}
          </h1>
          <p className="max-w-xl text-sm leading-relaxed text-white/85 md:text-base">
            {cur.description}
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href={cur.ctaPrimaryHref}
              onClick={() => trackClick(cur.id)}
              className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-[#075E63] shadow-md transition hover:bg-[#CCFBF1]">
              {cur.ctaPrimaryLabel} <ArrowRight className="size-4" />
            </Link>
            {cur.ctaSecondaryLabel && cur.ctaSecondaryHref && (
              <Link
                href={cur.ctaSecondaryHref}
                onClick={() => trackClick(cur.id)}
                className="inline-flex items-center gap-2 rounded-full border border-white/35 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-xs transition hover:bg-white/20">
                {cur.ctaSecondaryLabel}
              </Link>
            )}
          </div>
        </div>

        {/* Bottom Controls */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2" role="tablist" aria-label="Carousel slides">
            {slides.map((s, i) => (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={i === index}
                aria-label={`Slide ${i + 1}: ${s.title}`}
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
              aria-label={paused ? 'Resume auto rotation' : 'Pause auto rotation'}
              onClick={() => setPaused((p) => !p)}
              className="flex size-9 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-black/20 text-white backdrop-blur-xs hover:bg-black/35">
              {paused ? <Play className="size-4" /> : <Pause className="size-4" />}
            </button>
            <button
              type="button"
              aria-label="Previous slide"
              onClick={prev}
              className="flex size-9 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-black/20 text-white backdrop-blur-xs hover:bg-black/35">
              <ChevronLeft className="size-4" />
            </button>
            <button
              type="button"
              aria-label="Next slide"
              onClick={next}
              className="flex size-9 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-black/20 text-white backdrop-blur-xs hover:bg-black/35">
              <ChevronRight className="size-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
