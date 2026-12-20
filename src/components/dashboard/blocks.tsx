'use client';
import { ArrowRight, Medal, type LucideIcon } from 'lucide-react';
import Link from 'next/link';
import { Avatar, Btn, Card, CardHeader, Pill, cx } from './ui';

const TILE_BG: Record<string, string> = {
  violet: 'bg-primary-100 text-primary-700',
  cyan: 'bg-ns-cyan-light text-[#0b6a72]',
  yellow: 'bg-ns-yellow-light text-[#1d4ed8]',
  green: 'bg-ns-green-light text-[#3f6b00]',
  red: 'bg-[#ffe4dc] text-[#b3361a]',
};

export type QuickTile = { label: string; href: string; icon: LucideIcon; tone: keyof typeof TILE_BG };

/** Unstop-style row of pastel category tiles. */
export function QuickTiles({ items }: { items: QuickTile[] }) {
  return (
    <div className="grid gap-3" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(118px, 1fr))' }}>
      {items.map((t) => (
        <Link key={t.label} href={t.href} className="group shadow-1 hover:shadow-2 flex flex-col items-center gap-2.5 rounded-3xl border border-white bg-gradient-to-b from-white to-primary-50 p-4 text-center transition-all hover:-translate-y-1">
          <span className={cx('flex size-12 items-center justify-center rounded-2xl transition-transform group-hover:scale-110', TILE_BG[t.tone])}><t.icon className="size-6" /></span>
          <span className="text-tagline-3 text-secondary font-medium">{t.label}</span>
        </Link>
      ))}
    </div>
  );
}

/** Techsnap-style promo banner. */
export function PromoBanner({ badge, title, text, cta, href, tone = 'dark', image }: { badge: string; title: string; text: string; cta: string; href: string; tone?: 'dark' | 'violet'; image?: string }) {
  return (
    <section className={cx('relative flex h-full flex-col justify-center overflow-hidden rounded-3xl bg-gradient-to-br p-6 text-white md:p-8', tone === 'dark' ? 'from-secondary to-primary-800' : 'from-primary-500 to-primary-800')}>
      {image && (
        <>
          <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${image})` }} />
          <div className="from-secondary/90 via-secondary/70 to-secondary/30 absolute inset-0 bg-gradient-to-r" />
        </>
      )}
      <div className="bg-ns-cyan/30 absolute -top-16 -right-10 size-56 rounded-full blur-3xl" />
      <div className="bg-primary-400/40 absolute -bottom-16 left-1/3 size-56 rounded-full blur-3xl" />
      <div className="relative flex flex-col justify-between gap-5 md:flex-row md:items-center">
        <div className="max-w-[560px]">
          <span className="inline-flex rounded-full bg-white/15 px-3 py-1 text-tagline-3 backdrop-blur">{badge}</span>
          <h3 className="!text-heading-5 md:!text-heading-4 mt-4 !font-medium !text-white">{title}</h3>
          <p className="mt-2 !text-white/70">{text}</p>
        </div>
        <Btn variant="dark" href={href} className="!bg-ns-green !text-secondary hover:!bg-white shrink-0">{cta} <ArrowRight className="size-4" /></Btn>
      </div>
    </section>
  );
}

/** Techsnap-style leaderboard with a pinned highlighted row. */
export function Leaderboard({ title, sub, rows, unit }: { title: string; sub?: string; rows: { name: string; sub?: string; value: number; me?: boolean }[]; unit?: string }) {
  return (
    <Card>
      <CardHeader title={title} sub={sub} action={<Medal className="text-primary-500 size-5" />} />
      <ul className="space-y-1.5">
        {rows.map((r, i) => (
          <li key={r.name} className={cx('flex items-center gap-3 rounded-2xl p-2.5', r.me && 'bg-primary-50')}>
            <span className="text-tagline-3 w-5 text-center font-medium">{i + 1}</span>
            <Avatar name={r.name} size="sm" />
            <div className="min-w-0 flex-1 leading-tight">
              <p className="text-tagline-2 text-secondary truncate font-medium">{r.name}{r.me && <Pill tone="violet" className="ml-2">You</Pill>}</p>
              {r.sub && <p className="text-[11px]">{r.sub}</p>}
            </div>
            <span className="text-tagline-3 text-secondary font-medium">{r.value.toLocaleString()}{unit}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

const POSTER = [
  'from-primary-500 to-primary-800', 'from-[#0f8f9b] to-[#0b4f6c]', 'from-[#e8590c] to-[#a8321a]', 'from-[#3f8a00] to-[#1f5c2e]', 'from-secondary to-background-9',
];

/** Unstop-style horizontally scrolling poster cards. */
export function FeaturedRail({ title, sub, items }: { title: string; sub?: string; items: { org: string; title: string; meta: string; tag: string; href?: string }[] }) {
  return (
    <div>
      <div className="mb-4 flex items-end justify-between">
        <div className="flex items-center gap-3"><span className="bg-primary-500 h-6 w-1 rounded-full" /><div><h3 className="text-tagline-1 text-secondary font-medium">{title}</h3>{sub && <p className="text-tagline-3">{sub}</p>}</div></div>
      </div>
      <div className="-mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-3 md:-mx-8 md:px-8">
        {items.map((it, i) => (
          <Link key={it.title} href={it.href ?? '#'} className="group shadow-1 hover:shadow-3 w-[230px] shrink-0 snap-start overflow-hidden rounded-3xl bg-white transition-all hover:-translate-y-1">
            <div className={cx('relative flex h-[150px] flex-col justify-between bg-gradient-to-br p-4 text-white', POSTER[i % POSTER.length])}>
              <span className="w-fit rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] backdrop-blur">{it.tag}</span>
              <p className="text-tagline-1 leading-snug font-medium !text-white">{it.title}</p>
              <i className="absolute -right-6 -bottom-6 size-24 rounded-full bg-white/10" />
            </div>
            <div className="p-4"><p className="text-tagline-2 text-secondary font-medium">{it.org}</p><p className="text-tagline-3 mt-0.5">{it.meta}</p></div>
          </Link>
        ))}
      </div>
    </div>
  );
}
