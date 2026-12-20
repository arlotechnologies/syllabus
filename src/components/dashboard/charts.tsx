'use client';
import { ReactNode, useId } from 'react';

const scale = (v: number, min: number, max: number, a: number, b: number) =>
  max === min ? (a + b) / 2 : a + ((v - min) / (max - min)) * (b - a);

export function Sparkline({ data, color = '#864ffe', className = 'h-10 w-24' }: { data: number[]; color?: string; className?: string }) {
  const id = useId();
  const min = Math.min(...data);
  const max = Math.max(...data);
  const pts = data.map((v, i) => [scale(i, 0, data.length - 1, 2, 98), scale(v, min, max, 28, 4)]);
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0]},${p[1]}`).join(' ');
  return (
    <svg viewBox="0 0 100 32" className={className} preserveAspectRatio="none" aria-hidden>
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity=".3" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${line} L98,32 L2,32 Z`} fill={`url(#${id})`} />
      <path d={line} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export type Series = { name: string; color: string; values: number[] };

export function AreaChart({ labels, series, height = 220 }: { labels: string[]; series: Series[]; height?: number }) {
  const uid = useId();
  const W = 640;
  const H = height;
  const padL = 36;
  const padB = 26;
  const padT = 10;
  const padR = 8;
  const all = series.flatMap((s) => s.values);
  const max = Math.ceil(Math.max(...all) * 1.1);
  const min = 0;
  const x = (i: number) => scale(i, 0, labels.length - 1, padL, W - padR);
  const y = (v: number) => scale(v, min, max, H - padB, padT);
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => Math.round(min + t * (max - min)));
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Trend chart">
        <defs>
          {series.map((s, i) => (
            <linearGradient key={s.name} id={`${uid}-${i}`} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor={s.color} stopOpacity=".28" />
              <stop offset="1" stopColor={s.color} stopOpacity="0" />
            </linearGradient>
          ))}
        </defs>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={padL} x2={W - padR} y1={y(t)} y2={y(t)} stroke="#e3e7ed" strokeDasharray="3 4" />
            <text x={padL - 6} y={y(t) + 3} textAnchor="end" fontSize="10" fill="#8b93a1">{t}</text>
          </g>
        ))}
        {labels.map((l, i) => (
          <text key={l} x={x(i)} y={H - 6} textAnchor="middle" fontSize="10" fill="#8b93a1">{l}</text>
        ))}
        {series.map((s, i) => {
          const d = s.values.map((v, k) => `${k ? 'L' : 'M'}${x(k)},${y(v)}`).join(' ');
          return (
            <g key={s.name}>
              <path d={`${d} L${x(s.values.length - 1)},${H - padB} L${x(0)},${H - padB} Z`} fill={`url(#${uid}-${i})`} />
              <path d={d} fill="none" stroke={s.color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              {s.values.map((v, k) => (
                <circle key={k} cx={x(k)} cy={y(v)} r="3" fill="#fff" stroke={s.color} strokeWidth="2" />
              ))}
            </g>
          );
        })}
      </svg>
      <div className="mt-2 flex flex-wrap gap-4">
        {series.map((s) => (
          <span key={s.name} className="text-tagline-3 text-secondary/70 flex items-center gap-1.5">
            <i className="size-2.5 rounded-full" style={{ background: s.color }} />
            {s.name}
          </span>
        ))}
      </div>
    </div>
  );
}

export function BarChart({ items, height = 180, color = '#864ffe' }: { items: { label: string; value: number; color?: string }[]; height?: number; color?: string }) {
  const max = Math.max(...items.map((i) => i.value)) || 1;
  return (
    <div className="flex items-end gap-3" style={{ height }}>
      {items.map((it) => (
        <div key={it.label} className="group flex h-full flex-1 flex-col items-center justify-end gap-2">
          <span className="text-tagline-3 text-secondary font-medium opacity-0 transition-opacity group-hover:opacity-100">{it.value}</span>
          <div className="w-full rounded-t-xl transition-all duration-500 group-hover:opacity-80" style={{ height: `${(it.value / max) * 78}%`, background: it.color ?? color, minHeight: 6 }} />
          <span className="text-tagline-3 text-secondary/60">{it.label}</span>
        </div>
      ))}
    </div>
  );
}

export function HBars({ items }: { items: { label: string; value: number; max?: number; color?: string; suffix?: string }[] }) {
  return (
    <ul className="space-y-3.5">
      {items.map((it) => (
        <li key={it.label}>
          <div className="text-tagline-3 text-secondary mb-1.5 flex justify-between">
            <span>{it.label}</span>
            <span className="font-medium">{it.value}{it.suffix ?? ''}</span>
          </div>
          <div className="bg-background-4 h-2 overflow-hidden rounded-full">
            <div className="h-full rounded-full transition-all duration-700" style={{ width: `${Math.min(100, (it.value / (it.max ?? 100)) * 100)}%`, background: it.color ?? '#864ffe' }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

export function Donut({ parts, size = 150, thickness = 18, center }: { parts: { label: string; value: number; color: string }[]; size?: number; thickness?: number; center?: ReactNode }) {
  const total = parts.reduce((a, p) => a + p.value, 0) || 1;
  const r = (size - thickness) / 2;
  const c = 2 * Math.PI * r;
  let acc = 0;
  return (
    <div className="flex flex-wrap items-center gap-6">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden>
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#f0f2f6" strokeWidth={thickness} />
          {parts.map((p) => {
            const len = (p.value / total) * c;
            const el = (
              <circle key={p.label} cx={size / 2} cy={size / 2} r={r} fill="none" stroke={p.color} strokeWidth={thickness} strokeDasharray={`${Math.max(len - 3, 0)} ${c}`} strokeDashoffset={-acc} strokeLinecap="round" />
            );
            acc += len;
            return el;
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">{center}</div>
      </div>
      <ul className="space-y-2">
        {parts.map((p) => (
          <li key={p.label} className="text-tagline-3 text-secondary flex items-center gap-2">
            <i className="size-2.5 rounded-full" style={{ background: p.color }} />
            {p.label}
            <b className="ml-1 font-medium">{p.value}</b>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Ring({ value, size = 96, stroke = 10, color = '#864ffe', label, sub }: { value: number; size?: number; stroke?: number; color?: string; label?: string; sub?: string }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(134,79,254,.14)" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - value / 100)} style={{ transition: 'stroke-dashoffset 1s ease' }} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center leading-tight">
        <span className="text-heading-6 text-secondary font-medium">{label ?? `${value}`}</span>
        {sub && <span className="text-secondary/60 text-[10px]">{sub}</span>}
      </div>
    </div>
  );
}

export function Funnel({ stages }: { stages: { label: string; value: number; color: string }[] }) {
  const max = stages[0]?.value || 1;
  return (
    <ul className="space-y-2.5">
      {stages.map((s, i) => (
        <li key={s.label} className="flex items-center gap-3">
          <span className="text-tagline-3 text-secondary/70 w-24 shrink-0">{s.label}</span>
          <div className="bg-background-4 h-8 flex-1 overflow-hidden rounded-xl">
            <div className="text-tagline-3 text-secondary flex h-full items-center rounded-xl px-3 font-medium transition-all duration-700" style={{ width: `${(s.value / max) * 100}%`, background: s.color, minWidth: 44 }}>
              {s.value}
            </div>
          </div>
          <span className="text-tagline-3 text-secondary/50 w-10 text-right">{i ? `${Math.round((s.value / stages[i - 1].value) * 100)}%` : ''}</span>
        </li>
      ))}
    </ul>
  );
}
