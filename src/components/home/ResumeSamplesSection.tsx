'use client';

import type { Resume, TemplateId } from '@/components/dashboard/atsEngine';
import {
  RESUME_SAMPLES,
  type ResumeSampleItem,
  SAMPLE_CATEGORIES,
  type SampleCategory,
} from '@/components/dashboard/resumeSamplesData';
import { useSession } from '@/lib/auth';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Eye,
  FileText,
  Layers,
  LayoutTemplate,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import RevealAnimation from '../animation/RevealAnimation';

const TEMPLATE_FILTERS: { id: 'original' | TemplateId; label: string; desc: string }[] = [
  { id: 'original', label: 'ATS Default', desc: 'Role-matched' },
  { id: 'modern', label: 'Modern', desc: 'Clean accent bar' },
  { id: 'classic', label: 'Classic', desc: 'Serif editorial' },
  { id: 'compact', label: 'Compact', desc: 'High-density' },
  { id: 'split', label: 'Split', desc: 'Sidebar + main' },
  { id: 'bold', label: 'Bold', desc: 'Full-bleed header' },
];

const TEMPLATE_LABELS: Record<TemplateId, string> = {
  modern: 'Modern',
  classic: 'Classic',
  compact: 'Compact',
  split: 'Split',
  bold: 'Bold',
};

function TemplateIcon({ id, active }: { id: 'original' | TemplateId; active: boolean }) {
  const stroke = active ? 'currentColor' : '#64748b';
  if (id === 'split') {
    return (
      <svg viewBox="0 0 18 20" className="size-3.5 shrink-0" fill="none" aria-hidden="true">
        <rect x="1.5" y="1.5" width="15" height="17" rx="2" stroke={stroke} strokeWidth="1.5" />
        <line x1="6.5" y1="2" x2="6.5" y2="18" stroke={stroke} strokeWidth="1.5" />
      </svg>
    );
  }
  if (id === 'bold') {
    return (
      <svg viewBox="0 0 18 20" className="size-3.5 shrink-0" fill="none" aria-hidden="true">
        <rect x="1.5" y="1.5" width="15" height="17" rx="2" stroke={stroke} strokeWidth="1.5" />
        <rect x="2" y="2" width="14" height="5" rx="1" fill={stroke} />
      </svg>
    );
  }
  if (id === 'classic') {
    return (
      <svg viewBox="0 0 18 20" className="size-3.5 shrink-0" fill="none" aria-hidden="true">
        <rect x="1.5" y="1.5" width="15" height="17" rx="2" stroke={stroke} strokeWidth="1.5" />
        <line x1="5" y1="5.5" x2="13" y2="5.5" stroke={stroke} strokeWidth="1.5" strokeLinecap="round" />
        <line x1="4" y1="9.5" x2="14" y2="9.5" stroke={stroke} strokeWidth="1.2" strokeLinecap="round" />
        <line x1="4" y1="13" x2="11" y2="13" stroke={stroke} strokeWidth="1.2" strokeLinecap="round" />
      </svg>
    );
  }
  if (id === 'compact') {
    return (
      <svg viewBox="0 0 18 20" className="size-3.5 shrink-0" fill="none" aria-hidden="true">
        <rect x="1.5" y="1.5" width="15" height="17" rx="2" stroke={stroke} strokeWidth="1.5" />
        <line x1="4" y1="5" x2="14" y2="5" stroke={stroke} strokeWidth="1.3" strokeLinecap="round" />
        <line x1="4" y1="8.2" x2="14" y2="8.2" stroke={stroke} strokeWidth="1.2" strokeLinecap="round" />
        <line x1="4" y1="11.4" x2="14" y2="11.4" stroke={stroke} strokeWidth="1.2" strokeLinecap="round" />
        <line x1="4" y1="14.6" x2="10" y2="14.6" stroke={stroke} strokeWidth="1.2" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 18 20" className="size-3.5 shrink-0" fill="none" aria-hidden="true">
      <rect x="1.5" y="1.5" width="15" height="17" rx="2" stroke={stroke} strokeWidth="1.5" />
      <line x1="4" y1="5.5" x2="10" y2="5.5" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" />
      <line x1="4" y1="9.5" x2="14" y2="9.5" stroke={stroke} strokeWidth="1.2" strokeLinecap="round" />
      <line x1="4" y1="13" x2="12" y2="13" stroke={stroke} strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

function MiniResumeSheet({ r, tpl }: { r: Resume; tpl: TemplateId }) {
  const firstExp = r.experience[0];
  const firstBullet = firstExp?.bullets.split('\n')[0] ?? '';
  const skills = r.skills.split(',').map((s) => s.trim()).filter(Boolean).slice(0, 5);
  const initials = r.name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div
      className={`relative h-[262px] overflow-hidden rounded-xl border border-slate-200/90 bg-white p-3.5 text-[8.8px] leading-[1.38] text-[#1e293b] shadow-[0_8px_24px_-8px_rgba(15,23,42,0.14)] transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-[0_18px_36px_-10px_rgba(37,99,235,0.24)] ${
        tpl === 'classic' ? 'font-serif' : ''
      }`}>
      {/* Subtle top accent bar for Modern */}
      {tpl === 'modern' && (
        <div className="absolute top-0 right-0 left-0 h-1.5" style={{ background: r.accent }} />
      )}

      {/* Header */}
      {tpl === 'bold' ? (
        <div className="-mx-3.5 -mt-3.5 mb-2.5 px-3.5 py-2.5 text-white" style={{ background: r.accent }}>
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate text-[11.5px] font-bold tracking-tight">{r.name}</p>
              <p className="truncate text-[8.2px] opacity-90">{r.headline}</p>
            </div>
            <span className="shrink-0 rounded bg-white/20 px-1.5 py-0.5 text-[7.5px] font-semibold">
              {r.location.split(',')[0]}
            </span>
          </div>
        </div>
      ) : (
        <div
          className={`mb-2 pb-1.5 ${tpl === 'modern' ? 'pt-1' : ''} ${
            tpl === 'classic' ? 'border-b-2 border-double border-slate-400 text-center' : 'border-b border-slate-200'
          }`}>
          <p className="truncate text-[11.5px] font-bold tracking-tight text-[#0f172a]">{r.name}</p>
          <p className="truncate text-[8.2px] text-slate-600">
            {r.headline} · {r.location}
          </p>
        </div>
      )}

      {/* Body */}
      <div className={tpl === 'split' ? 'grid grid-cols-12 gap-2.5' : 'space-y-1.5'}>
        {tpl === 'split' && (
          <div
            className="col-span-4 space-y-2 rounded-lg p-2"
            style={{ backgroundColor: `${r.accent}12` }}>
            <div
              className="flex size-6 items-center justify-center rounded-md text-[8px] font-bold text-white"
              style={{ backgroundColor: r.accent }}>
              {initials}
            </div>
            <div>
              <p className="text-[7.5px] font-bold tracking-wider uppercase" style={{ color: r.accent }}>
                Skills
              </p>
              <div className="mt-1 space-y-0.5 text-[7.8px] text-slate-700">
                {skills.slice(0, 4).map((s) => (
                  <div key={s} className="truncate">
                    • {s}
                  </div>
                ))}
              </div>
            </div>
            {r.education[0] && (
              <div>
                <p className="text-[7.5px] font-bold tracking-wider uppercase" style={{ color: r.accent }}>
                  Edu
                </p>
                <p className="mt-0.5 line-clamp-2 text-[7.5px] text-slate-600">
                  {r.education[0].degree}
                </p>
              </div>
            )}
          </div>
        )}

        <div className={tpl === 'split' ? 'col-span-8 space-y-1.5' : 'space-y-1.5'}>
          <div>
            <p
              className={`pb-0.5 text-[7.8px] font-bold tracking-wider uppercase ${
                tpl === 'bold' ? 'border-l-2 pl-1.5' : 'border-b border-slate-200'
              }`}
              style={{
                color: r.accent,
                borderColor: tpl === 'bold' ? r.accent : undefined,
              }}>
              Summary
            </p>
            <p className="mt-0.5 line-clamp-2 text-[8.2px] text-slate-700">{r.summary}</p>
          </div>

          {firstExp && (
            <div>
              <p
                className={`pb-0.5 text-[7.8px] font-bold tracking-wider uppercase ${
                  tpl === 'bold' ? 'border-l-2 pl-1.5' : 'border-b border-slate-200'
                }`}
                style={{
                  color: r.accent,
                  borderColor: tpl === 'bold' ? r.accent : undefined,
                }}>
                Experience
              </p>
              <div className="mt-0.5 flex items-baseline justify-between gap-1 text-[8.3px] font-semibold text-slate-900">
                <span className="truncate">
                  {firstExp.role} · {firstExp.company}
                </span>
                <span className="shrink-0 text-[7.5px] font-normal text-slate-500">{firstExp.period}</span>
              </div>
              <p className="mt-0.5 line-clamp-2 text-[8px] text-slate-600">• {firstBullet}</p>
            </div>
          )}

          {tpl !== 'split' && r.education[0] && (
            <div>
              <p
                className={`pb-0.5 text-[7.8px] font-bold tracking-wider uppercase ${
                  tpl === 'bold' ? 'border-l-2 pl-1.5' : 'border-b border-slate-200'
                }`}
                style={{
                  color: r.accent,
                  borderColor: tpl === 'bold' ? r.accent : undefined,
                }}>
                Education
              </p>
              <p className="mt-0.5 truncate text-[8px] text-slate-700">
                <strong>{r.education[0].degree}</strong>, {r.education[0].school} · {r.education[0].score}
              </p>
            </div>
          )}

          {tpl !== 'split' && (
            <div>
              <p
                className={`pb-0.5 text-[7.8px] font-bold tracking-wider uppercase ${
                  tpl === 'bold' ? 'border-l-2 pl-1.5' : 'border-b border-slate-200'
                }`}
                style={{
                  color: r.accent,
                  borderColor: tpl === 'bold' ? r.accent : undefined,
                }}>
                Core Skills
              </p>
              <div className="mt-1 flex flex-wrap gap-1">
                {skills.slice(0, tpl === 'compact' ? 5 : 4).map((s) => (
                  <span
                    key={s}
                    className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[7.2px] font-medium text-slate-700">
                    {s}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom fade for clean A4 cutoff */}
      <div className="pointer-events-none absolute right-0 bottom-0 left-0 h-8 bg-gradient-to-t from-white via-white/80 to-transparent" />
    </div>
  );
}

function FullResumeSheet({ r, tpl }: { r: Resume; tpl: TemplateId }) {
  const skills = r.skills.split(',').map((s) => s.trim()).filter(Boolean);

  const sectionHeading = (label: string) => (
    <h4
      className={`mb-1.5 text-[11px] font-bold tracking-wider uppercase ${
        tpl === 'bold' ? 'border-l-[3px] pl-2' : 'border-b border-slate-200 pb-1'
      }`}
      style={{ color: r.accent, borderColor: tpl === 'bold' ? r.accent : undefined }}>
      {label}
    </h4>
  );

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 text-[13px] leading-relaxed text-[#1e293b] shadow-[0_12px_36px_-10px_rgba(15,23,42,0.12)] sm:p-8 ${
        tpl === 'classic' ? 'font-serif' : ''
      }`}>
      {tpl === 'modern' && (
        <div className="absolute top-0 right-0 left-0 h-2" style={{ background: r.accent }} />
      )}

      {/* Header */}
      {tpl === 'bold' ? (
        <div className="-mx-6 -mt-6 mb-6 px-6 py-5 text-white sm:-mx-8 sm:-mt-8 sm:px-8" style={{ background: r.accent }}>
          <h3 className="text-xl font-bold tracking-tight text-white">{r.name}</h3>
          <p className="mt-0.5 text-sm text-white/90">{r.headline}</p>
          <p className="mt-1 text-xs text-white/80">
            {r.email} · {r.phone} · {r.location}
          </p>
        </div>
      ) : (
        <div
          className={`mb-5 pb-4 ${tpl === 'modern' ? 'pt-1' : ''} ${
            tpl === 'classic' ? 'border-b-2 border-double border-slate-400 text-center' : 'border-b border-slate-200'
          }`}>
          <h3 className="text-xl font-bold tracking-tight text-slate-900">{r.name}</h3>
          <p className="mt-0.5 text-sm font-medium text-slate-700">{r.headline}</p>
          <p className="mt-1 text-xs text-slate-500">
            {r.email} · {r.phone} · {r.location}
          </p>
        </div>
      )}

      {/* Body */}
      <div className={tpl === 'split' ? 'grid gap-6 md:grid-cols-12' : 'space-y-5'}>
        {tpl === 'split' && (
          <aside className="space-y-5 rounded-xl p-4 md:col-span-4" style={{ backgroundColor: `${r.accent}0f` }}>
            <div>
              {sectionHeading('Skills')}
              <div className="flex flex-wrap gap-1.5">
                {skills.map((s) => (
                  <span
                    key={s}
                    className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-xs font-medium text-slate-700">
                    {s}
                  </span>
                ))}
              </div>
            </div>
            <div>
              {sectionHeading('Education')}
              <div className="space-y-2.5">
                {r.education.map((d) => (
                  <div key={d.id} className="text-xs">
                    <p className="font-semibold text-slate-900">{d.degree}</p>
                    <p className="text-slate-600">{d.school}</p>
                    <p className="text-slate-500">
                      {d.score} · {d.period}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        )}

        <div className={tpl === 'split' ? 'space-y-5 md:col-span-8' : 'space-y-5'}>
          <div>
            {sectionHeading('Summary')}
            <p className="text-slate-700">{r.summary}</p>
          </div>

          <div>
            {sectionHeading('Experience')}
            <div className="space-y-3.5">
              {r.experience.map((e) => (
                <div key={e.id}>
                  <div className="flex flex-wrap items-baseline justify-between gap-2 font-semibold text-slate-900">
                    <span>
                      {e.role}, <span className="font-medium text-slate-700">{e.company}</span>
                    </span>
                    <span className="text-xs font-normal text-slate-500">{e.period}</span>
                  </div>
                  <ul className="mt-1 list-disc space-y-1 pl-5 text-slate-700">
                    {e.bullets.split('\n').map((b, i) => (
                      <li key={i}>{b}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          {r.projects.length > 0 && (
            <div>
              {sectionHeading('Projects')}
              <div className="space-y-3">
                {r.projects.map((p) => (
                  <div key={p.id}>
                    <p className="font-semibold text-slate-900">
                      {p.name} <span className="font-normal text-slate-500">({p.tech})</span>
                    </p>
                    <ul className="mt-1 list-disc space-y-1 pl-5 text-slate-700">
                      {p.bullets.split('\n').map((b, i) => (
                        <li key={i}>{b}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tpl !== 'split' && (
            <>
              <div>
                {sectionHeading('Education')}
                <div className="space-y-1.5">
                  {r.education.map((d) => (
                    <div key={d.id} className="flex flex-wrap items-baseline justify-between gap-2">
                      <span>
                        <strong className="text-slate-900">{d.degree}</strong>, {d.school}
                      </span>
                      <span className="text-xs text-slate-500">
                        {d.score} · {d.period}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                {sectionHeading('Skills')}
                <div className="flex flex-wrap gap-1.5">
                  {skills.map((s) => (
                    <span
                      key={s}
                      className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

const ResumeSamplesSection = () => {
  const { profile } = useSession();
  const [category, setCategory] = useState<SampleCategory>('All');
  const [templateOverride, setTemplateOverride] = useState<'original' | TemplateId>('original');
  const [query, setQuery] = useState('');
  const [limit, setLimit] = useState(8);
  const [previewItem, setPreviewItem] = useState<ResumeSampleItem | null>(null);
  const [modalTemplate, setModalTemplate] = useState<TemplateId | null>(null);

  const categoryCounts = useMemo(() => {
    const counts: Record<SampleCategory, number> = {
      All: RESUME_SAMPLES.length,
      'Tech & Engineering': 0,
      'Data & AI': 0,
      'Product & Design': 0,
      'Business & Finance': 0,
      'Freshers & Interns': 0,
    };
    for (const s of RESUME_SAMPLES) {
      counts[s.category] += 1;
    }
    return counts;
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return RESUME_SAMPLES.filter((item) => {
      if (category !== 'All' && item.category !== category) { return false; }
      if (!q) { return true; }
      return (
        item.roleTitle.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.resume.skills.toLowerCase().includes(q) ||
        item.resume.headline.toLowerCase().includes(q)
      );
    });
  }, [category, query]);

  const effectiveTemplate = (item: ResumeSampleItem): TemplateId =>
    templateOverride === 'original' ? item.resume.template : templateOverride;

  const builderHref = (item: ResumeSampleItem, overrideTpl?: TemplateId) => {
    const tpl = overrideTpl ?? effectiveTemplate(item);
    const dest = `/dashboard/student/resume-builder?sample=${encodeURIComponent(item.id)}&template=${encodeURIComponent(tpl)}`;
    return profile ? dest : `/login?next=${encodeURIComponent(dest)}`;
  };

  const openPreview = (item: ResumeSampleItem) => {
    setPreviewItem(item);
    setModalTemplate(effectiveTemplate(item));
  };

  const closePreview = () => {
    setPreviewItem(null);
    setModalTemplate(null);
  };

  return (
    <section id="resume-samples" className="max-[1920px]:px-5 py-12 md:py-16">
      <div className="relative mx-auto max-w-[1600px] overflow-hidden rounded-3xl border border-blue-100/90 bg-gradient-to-b from-[#eff6ff]/70 via-[#f8fafc] to-white px-5 py-14 md:px-10 md:py-20 xl:rounded-4xl">
        {/* Subtle decorative glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 h-64 w-[680px] -translate-x-1/2 rounded-full bg-blue-400/10 blur-3xl"
        />

        <div className="main-container relative space-y-10">
          {/* Header */}
          <div className="mx-auto max-w-[820px] space-y-4 text-center">
            <RevealAnimation delay={0.05}>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-white/90 px-4 py-1.5 text-xs font-semibold text-blue-700 shadow-2xs">
                <Sparkles className="size-3.5" /> {RESUME_SAMPLES.length}+ ATS-Tested Resume Templates &amp; Samples
              </span>
            </RevealAnimation>
            <RevealAnimation delay={0.1}>
              <h2>Resume templates &amp; industry samples</h2>
            </RevealAnimation>
            <RevealAnimation delay={0.2}>
              <p className="mx-auto max-w-[660px]">
                Switch layouts live across 5 recruiter-approved ATS templates and browse complete, metric-driven resumes across engineering, AI, product, finance, and campus internships.
              </p>
            </RevealAnimation>

            {/* Quick Value Strip */}
            <RevealAnimation delay={0.25}>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-1 text-xs font-medium text-secondary/75">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-stroke-3 bg-white px-3.5 py-1">
                  <LayoutTemplate className="size-3.5 text-blue-600" /> 5 ATS-Safe Layouts
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-stroke-3 bg-white px-3.5 py-1">
                  <Layers className="size-3.5 text-blue-600" /> 5 Industry Tracks
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-stroke-3 bg-white px-3.5 py-1">
                  <Award className="size-3.5 text-emerald-600" /> 94+ Avg. ATS Score
                </span>
              </div>
            </RevealAnimation>
          </div>

          {/* Search + Template Layout Switcher + Category Tabs */}
          <div className="space-y-4 rounded-3xl border border-stroke-3 bg-white/95 p-4 shadow-[0_10px_30px_-12px_rgba(15,23,42,0.08)] backdrop-blur-xs md:p-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="relative flex-1 lg:max-w-md">
                <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-secondary/45" />
                <input
                  type="search"
                  aria-label="Search resume samples"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search by role, skill, or industry (e.g. Python, SDE, Product)..."
                  className="text-tagline-2 w-full rounded-full border border-stroke-3 bg-[#f8fafc] py-2.5 pr-4 pl-10 text-secondary transition outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/15"
                />
              </div>

              {/* Visual Template Layout Chooser */}
              <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Choose template layout">
                <span className="text-tagline-3 mr-1 font-semibold text-secondary/65">Layout:</span>
                {TEMPLATE_FILTERS.map((t) => {
                  const active = templateOverride === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      title={t.desc}
                      onClick={() => setTemplateOverride(t.id)}
                      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-all ${
                        active
                          ? 'bg-gradient-to-r from-[#2563eb] to-[#1d4ed8] text-white shadow-sm'
                          : 'border border-stroke-3 bg-[#f8fafc] text-secondary/80 hover:border-blue-300 hover:bg-blue-50/60 hover:text-blue-700'
                      }`}>
                      <TemplateIcon id={t.id} active={active} />
                      <span>{t.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Category Tabs with Counts */}
            <div className="flex flex-wrap items-center gap-2 border-t border-stroke-4 pt-4" role="tablist" aria-label="Sample categories">
              {SAMPLE_CATEGORIES.map((c) => {
                const active = category === c;
                return (
                  <button
                    key={c}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setCategory(c)}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                      active
                        ? 'bg-secondary text-white shadow-xs'
                        : 'bg-[#f1f5f9] text-secondary/75 hover:bg-blue-50 hover:text-blue-700'
                    }`}>
                    <span>{c}</span>
                    <span
                      className={`rounded-full px-1.5 py-0.2 text-[10px] ${
                        active ? 'bg-white/20 text-white' : 'bg-white text-secondary/60'
                      }`}>
                      {categoryCounts[c]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sample Cards Grid */}
          {filtered.length === 0 ? (
            <div className="rounded-3xl border border-stroke-3 bg-white p-12 text-center">
              <p className="text-tagline-1 font-medium text-secondary">No resume samples match &ldquo;{query}&rdquo;.</p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setCategory('All');
                }}
                className="mt-3 cursor-pointer text-sm font-medium text-blue-600 underline">
                Reset filters
              </button>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
              {filtered.slice(0, limit).map((item) => {
                const tpl = effectiveTemplate(item);
                const r = item.resume;

                return (
                  <article
                    key={item.id}
                    className="group flex flex-col justify-between overflow-hidden rounded-3xl border border-stroke-3 bg-white p-3.5 shadow-1 transition-all duration-300 hover:border-blue-300 hover:shadow-2">
                    <div>
                      {/* Tinted Stage + Realistic Paper Sheet */}
                      <div className="relative mb-3.5 rounded-2xl bg-gradient-to-br from-slate-100/90 via-blue-50/50 to-slate-100 p-3">
                        <div className="mb-2 flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-0.5 text-[10px] font-semibold text-blue-700 shadow-2xs">
                            {TEMPLATE_LABELS[tpl]}
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10.5px] font-semibold text-emerald-700 ring-1 ring-emerald-200/70">
                            <CheckCircle2 className="size-3" /> ATS {item.atsScore}
                          </span>
                        </div>

                        <div className="relative">
                          <MiniResumeSheet r={r} tpl={tpl} />
                          <button
                            type="button"
                            onClick={() => openPreview(item)}
                            className="absolute right-2.5 bottom-2.5 inline-flex cursor-pointer items-center gap-1 rounded-full bg-secondary/90 px-3 py-1 text-[11px] font-medium text-white opacity-0 shadow-md backdrop-blur-xs transition-all duration-200 group-hover:opacity-100 hover:bg-blue-700">
                            <Eye className="size-3" /> Quick view
                          </button>
                        </div>
                      </div>

                      {/* Card Title & Meta */}
                      <div className="px-1 pb-3">
                        <span className="inline-block text-[10.5px] font-semibold tracking-wide text-blue-600 uppercase">
                          {item.category}
                        </span>
                        <h3 className="text-tagline-1 mt-0.5 line-clamp-1 font-semibold text-secondary">
                          {item.roleTitle}
                        </h3>
                        <p className="mt-0.5 line-clamp-1 text-[11.5px] text-secondary/60">{item.level}</p>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 px-1 pb-1">
                      <button
                        type="button"
                        onClick={() => openPreview(item)}
                        className="inline-flex cursor-pointer items-center justify-center gap-1 rounded-full border border-stroke-3 bg-white px-3.5 py-2 text-xs font-medium text-secondary transition hover:border-blue-400 hover:text-blue-700">
                        <Eye className="size-3.5" /> Preview
                      </button>
                      <Link
                        href={builderHref(item)}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#2563eb] to-[#1d4ed8] px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:from-[#1d4ed8] hover:to-[#1e40af]">
                        Use sample <ArrowRight className="size-3.5" />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {filtered.length > limit && (
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setLimit((n) => n + 12)}
                className="cursor-pointer rounded-full border border-blue-200 bg-white px-6 py-2.5 text-sm font-semibold text-blue-700 shadow-1 transition hover:bg-blue-50">
                Load more samples ({filtered.length - limit} remaining)
              </button>
              <button
                type="button"
                onClick={() => setLimit(filtered.length)}
                className="cursor-pointer rounded-full bg-gradient-to-r from-[#2563eb] to-[#1d4ed8] px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:from-[#1d4ed8] hover:to-[#1e40af]">
                View all {filtered.length} samples
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Full Sample Preview Modal with Live Template Switcher */}
      {previewItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={previewItem.roleTitle}
          onClick={closePreview}>
          <div
            className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-3xl bg-[#f8fafc] p-5 shadow-3 sm:p-7"
            onClick={(e) => e.stopPropagation()}>
            <div className="mb-5 flex flex-wrap items-start justify-between gap-4 border-b border-stroke-4 pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
                    <FileText className="size-3.5" /> {previewItem.category}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 className="size-3.5" /> ATS {previewItem.atsScore}/100
                  </span>
                </div>
                <h3 className="text-heading-5 mt-1.5 font-semibold text-secondary">{previewItem.roleTitle}</h3>
                <p className="text-tagline-3 text-secondary/65">{previewItem.level}</p>
              </div>
              <div className="flex items-center gap-2">
                <Link
                  href={builderHref(previewItem, modalTemplate ?? effectiveTemplate(previewItem))}
                  className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#2563eb] to-[#1d4ed8] px-4 py-2 text-xs font-semibold text-white shadow-sm hover:from-[#1d4ed8] hover:to-[#1e40af]">
                  Build your resume <ArrowRight className="size-3.5" />
                </Link>
                <button
                  type="button"
                  aria-label="Close preview"
                  onClick={closePreview}
                  className="cursor-pointer rounded-full border border-stroke-3 bg-white p-2 text-secondary hover:bg-slate-100">
                  <X className="size-4" />
                </button>
              </div>
            </div>

            {/* Live Template Switcher inside Modal */}
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-stroke-3 bg-white px-4 py-2.5">
              <span className="text-xs font-semibold text-secondary/70">Preview in template:</span>
              <div className="flex flex-wrap gap-1.5">
                {(['modern', 'classic', 'compact', 'split', 'bold'] as TemplateId[]).map((tpl) => {
                  const active = (modalTemplate ?? effectiveTemplate(previewItem)) === tpl;
                  return (
                    <button
                      key={tpl}
                      type="button"
                      onClick={() => setModalTemplate(tpl)}
                      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition ${
                        active
                          ? 'bg-gradient-to-r from-[#2563eb] to-[#1d4ed8] text-white shadow-2xs'
                          : 'border border-stroke-3 bg-[#f8fafc] text-secondary/80 hover:border-blue-300 hover:text-blue-700'
                      }`}>
                      <TemplateIcon id={tpl} active={active} />
                      {TEMPLATE_LABELS[tpl]}
                    </button>
                  );
                })}
              </div>
            </div>

            <FullResumeSheet
              r={previewItem.resume}
              tpl={modalTemplate ?? effectiveTemplate(previewItem)}
            />
          </div>
        </div>
      )}
    </section>
  );
};

ResumeSamplesSection.displayName = 'ResumeSamplesSection';
export default ResumeSamplesSection;
