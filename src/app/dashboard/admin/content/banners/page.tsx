'use client';

import type { BannerPlacement, BannerSlide, BannerStatus } from '@/lib/bannerStudio';
import { Archive, Check, LayoutTemplate, Plus, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { type FormEvent, useCallback, useEffect, useState } from 'react';

export default function AdminBannerStudioPage() {
  const [banners, setBanners] = useState<BannerSlide[]>([]);
  const [form, setForm] = useState({
    title: '',
    headline: '',
    description: '',
    badge: 'Featured',
    ctaPrimaryLabel: 'Explore now',
    ctaPrimaryHref: '/internships',
    placement: 'internships' as BannerPlacement,
    gradient: 'from-[#075E63] via-[#0D9488] to-[#0f172a]',
  });
  const [toast, setToast] = useState('');

  const load = useCallback(async () => {
    const res = await fetch('/api/banners?all=true', { cache: 'no-store' });
    const data = (await res.json()) as { banners?: BannerSlide[] };
    setBanners(data.banners ?? []);
  }, []);

  useEffect(() => { void load(); }, [load]);

  const createBanner = async (e: FormEvent) => {
    e.preventDefault();
    setToast('');
    const res = await fetch('/api/banners', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, status: 'published' }),
    });
    if (res.ok) {
      setToast('New banner published to carousel.');
      setForm({ ...form, title: '', headline: '', description: '' });
      await load();
    } else {
      setToast('Could not create banner.');
    }
  };

  const setStatus = async (id: string, status: BannerStatus) => {
    await fetch('/api/banners', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    });
    await load();
  };

  const remove = async (id: string) => {
    await fetch(`/api/banners?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
    await load();
  };

  const inputCls = 'mt-1 w-full rounded-xl border border-stroke-3 bg-white px-3.5 py-2 text-xs text-secondary outline-none focus:border-[#0D9488]';

  return (
    <main className="main-container py-28 md:py-32 space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#CCFBF1] px-3 py-1 text-xs font-semibold text-[#075E63]">
            <LayoutTemplate className="size-3.5" /> Syllabus Banner Studio
          </span>
          <h1 className="text-heading-3 mt-2 font-semibold text-secondary">Hero Carousel &amp; Banner Management</h1>
          <p className="mt-1 text-sm text-secondary/70">Manage promotional slides across Internships, Events, Mentorship, and Homepage without redeploying code.</p>
        </div>
        <Link href="/internships" className="rounded-full border border-stroke-3 bg-white px-4 py-2 text-xs font-semibold text-secondary hover:border-[#0D9488]">
          Preview on /internships →
        </Link>
      </div>

      {toast && <p className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800">{toast}</p>}

      <form onSubmit={createBanner} className="space-y-4 rounded-3xl border border-stroke-3 bg-white p-6 shadow-1">
        <h2 className="text-heading-6 flex items-center gap-2 font-semibold text-secondary"><Plus className="size-4 text-[#0D9488]" /> Add Promotional Slide</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <label className="text-xs font-medium text-secondary">Headline *<input required className={inputCls} value={form.headline} onChange={(e) => setForm({ ...form, headline: e.target.value })} placeholder="Summer Internship Drive 2027" /></label>
          <label className="text-xs font-medium text-secondary">Internal title<input className={inputCls} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Campaign label" /></label>
          <label className="text-xs font-medium text-secondary">Placement
            <select className={inputCls} value={form.placement} onChange={(e) => setForm({ ...form, placement: e.target.value as BannerPlacement })}>
              <option value="internships">Internship Portal</option>
              <option value="events">Events Portal</option>
              <option value="mentorship">Mentorship Portal</option>
              <option value="homepage">Homepage</option>
            </select>
          </label>
          <label className="text-xs font-medium text-secondary">Primary CTA label *<input required className={inputCls} value={form.ctaPrimaryLabel} onChange={(e) => setForm({ ...form, ctaPrimaryLabel: e.target.value })} /></label>
          <label className="text-xs font-medium text-secondary">CTA destination *<input required className={inputCls} value={form.ctaPrimaryHref} onChange={(e) => setForm({ ...form, ctaPrimaryHref: e.target.value })} /></label>
          <label className="text-xs font-medium text-secondary">Badge<input className={inputCls} value={form.badge} onChange={(e) => setForm({ ...form, badge: e.target.value })} /></label>
          <label className="text-xs font-medium text-secondary sm:col-span-2 lg:col-span-3">Description<input className={inputCls} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Short supporting copy rendered as accessible HTML." /></label>
        </div>
        <button type="submit" className="cursor-pointer rounded-full bg-[#0D9488] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#075E63]">
          Publish Banner
        </button>
      </form>

      <div className="grid gap-4 md:grid-cols-2">
        {banners.map((b) => (
          <div key={b.id} className="overflow-hidden rounded-3xl border border-stroke-3 bg-white shadow-1">
            <div className={`bg-gradient-to-br p-5 text-white ${b.gradient}`}>
              <div className="flex items-center justify-between text-[11px]">
                <span className="rounded-full bg-white/20 px-2.5 py-0.5 font-semibold">{b.placement}</span>
                <span className="rounded-full bg-black/25 px-2.5 py-0.5 uppercase">{b.status} · {b.clicks} clicks</span>
              </div>
              <p className="mt-2 text-lg font-bold">{b.headline}</p>
              <p className="mt-1 text-xs text-white/80 line-clamp-2">{b.description}</p>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 p-4 text-xs">
              <span className="text-secondary/65">Order #{b.order} · CTA: {b.ctaPrimaryLabel}</span>
              <div className="flex gap-2">
                {b.status !== 'published' ? (
                  <button type="button" onClick={() => setStatus(b.id, 'published')} className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 font-semibold text-emerald-700"><Check className="size-3" /> Publish</button>
                ) : (
                  <button type="button" onClick={() => setStatus(b.id, 'archived')} className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-slate-100 px-3 py-1 font-semibold text-secondary/75"><Archive className="size-3" /> Archive</button>
                )}
                <button type="button" aria-label="Delete banner" onClick={() => remove(b.id)} className="cursor-pointer rounded-full bg-red-50 p-1.5 text-red-600"><Trash2 className="size-3.5" /></button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
