'use client';

import type { OpportunityCard } from '../types';
import { ExternalLink } from 'lucide-react';
import Link from 'next/link';

const KIND_BADGE: Record<OpportunityCard['kind'], string> = {
  internship: 'bg-[#F4F2FE] text-[#6D1FE2] border-[#DCD4FF]',
  job: 'bg-blue-50 text-blue-700 border-blue-200',
  hackathon: 'bg-amber-50 text-amber-800 border-amber-200',
  course: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  test: 'bg-cyan-50 text-cyan-800 border-cyan-200',
};

export function OpportunityCardGrid({ cards }: { cards: OpportunityCard[] }) {
  if (!cards.length) { return null; }

  return (
    <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
      {cards.map((card) => {
        const isExternal = /^https?:\/\//i.test(card.href);
        const content = (
          <div className="flex h-full flex-col justify-between rounded-2xl border border-[#DFE4EB] bg-white p-3.5 transition hover:border-[#864FFE]/60 hover:shadow-sm dark:border-white/10 dark:bg-[#181D26]">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${KIND_BADGE[card.kind]}`}>
                  {card.kind}
                </span>
                <span className="truncate text-[10px] text-[#5F636B] dark:text-slate-400">{card.source}</span>
              </div>
              <h4 className="mt-2 line-clamp-2 text-sm font-semibold text-[#1A1A1C] dark:text-white">{card.title}</h4>
              <p className="mt-0.5 text-xs text-[#5F636B] dark:text-slate-300">{card.subtitle}</p>
              <p className="mt-1 text-xs font-medium text-[#1A1A1C]/80 dark:text-slate-200">{card.meta}</p>
              {card.tags.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1">
                  {card.tags.map((tag) => (
                    <span key={tag} className="rounded-md bg-[#F4F5F8] px-1.5 py-0.5 text-[10px] text-[#5F636B] dark:bg-white/10 dark:text-slate-300">
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
            <div className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#7C31F6] dark:text-[#A585FF]">
              <span>Open</span>
              <ExternalLink className="size-3" />
            </div>
          </div>
        );

        return isExternal ? (
          <a key={card.id} href={card.href} target="_blank" rel="noopener noreferrer" className="block h-full">
            {content}
          </a>
        ) : (
          <Link key={card.id} href={card.href} className="block h-full">
            {content}
          </Link>
        );
      })}
    </div>
  );
}
