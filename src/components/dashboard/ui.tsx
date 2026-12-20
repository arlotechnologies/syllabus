'use client';
import { ArrowDownRight, ArrowUpRight, type LucideIcon } from 'lucide-react';
import { ReactNode } from 'react';
import { Sparkline } from './charts';

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');

export function Card({ children, className, pad = true }: { children: ReactNode; className?: string; pad?: boolean }) {
  return (
    <div className={cx('rounded-3xl border border-stroke-4 bg-white shadow-1 transition-shadow duration-300 hover:shadow-2', pad && 'p-5 md:p-6', className)}>
      {children}
    </div>
  );
}

export function CardHeader({ title, sub, action }: { title: string; sub?: string; action?: ReactNode }) {
  return (
    <div className="mb-4 flex items-start justify-between gap-3">
      <div>
        <h3 className="text-tagline-1 text-secondary font-medium">{title}</h3>
        {sub && <p className="text-tagline-3 mt-0.5">{sub}</p>}
      </div>
      {action}
    </div>
  );
}

export function PageHeader({ title, sub, actions, badge }: { title: string; sub: string; actions?: ReactNode; badge?: string }) {
  return (
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        {badge && <span className="badge badge-yellow-v2 mb-3">{badge}</span>}
        <h1 className="!text-heading-5 md:!text-heading-4 !font-medium">{title}</h1>
        <p className="mt-1 max-w-[640px]">{sub}</p>
      </div>
      {actions && <div className="flex flex-wrap gap-2.5">{actions}</div>}
    </div>
  );
}

const TONES: Record<string, string> = {
  violet: 'bg-primary-100 text-primary-700',
  green: 'bg-ns-green-light text-[#3f6b00]',
  cyan: 'bg-ns-cyan-light text-[#0b6a72]',
  yellow: 'bg-ns-yellow-light text-[#1d4ed8]',
  red: 'bg-[#ffe4dc] text-[#b3361a]',
  gray: 'bg-background-4 text-secondary/70',
};
export type Tone = keyof typeof TONES;

export function Pill({ children, tone = 'gray', className }: { children: ReactNode; tone?: Tone; className?: string }) {
  return <span className={cx('text-tagline-3 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-medium', TONES[tone], className)}>{children}</span>;
}

export function IconChip({ icon: Icon, tone = 'violet', size = 'md' }: { icon: LucideIcon; tone?: Tone; size?: 'sm' | 'md' }) {
  return (
    <span className={cx('flex shrink-0 items-center justify-center rounded-2xl', TONES[tone], size === 'md' ? 'size-11' : 'size-9')}>
      <Icon className={size === 'md' ? 'size-5' : 'size-4'} />
    </span>
  );
}

export function StatCard({ label, value, delta, up = true, icon, tone = 'violet', spark, color }: {
  label: string; value: string; delta?: string; up?: boolean; icon: LucideIcon; tone?: Tone; spark?: number[]; color?: string;
}) {
  return (
    <Card className="group relative overflow-hidden">
      <div className="flex items-start justify-between">
        <IconChip icon={icon} tone={tone} />
        {spark && <Sparkline data={spark} color={color} />}
      </div>
      <p className="text-tagline-3 mt-4">{label}</p>
      <div className="mt-1 flex items-baseline gap-2">
        <span className="text-heading-5 md:text-heading-4 text-secondary font-medium">{value}</span>
        {delta && (
          <span className={cx('text-tagline-3 inline-flex items-center font-medium', up ? 'text-[#3f8a00]' : 'text-[#c2410c]')}>
            {up ? <ArrowUpRight className="size-3.5" /> : <ArrowDownRight className="size-3.5" />}
            {delta}
          </span>
        )}
      </div>
    </Card>
  );
}

export function Avatar({ name, size = 'md', className }: { name: string; size?: 'sm' | 'md' | 'lg'; className?: string }) {
  const initials = name.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase();
  const hue = [...name].reduce((a, c) => a + c.charCodeAt(0), 0) % 4;
  const bg = ['bg-gradient-to-br from-primary-300 to-primary-500', 'bg-gradient-to-br from-ns-cyan to-primary-400', 'bg-gradient-to-br from-ns-green to-ns-cyan', 'bg-gradient-to-br from-ns-yellow to-ns-red'][hue];
  const sz = { sm: 'size-8 text-[11px]', md: 'size-10 text-tagline-3', lg: 'size-14 text-tagline-1' }[size];
  return <span className={cx('text-secondary flex shrink-0 items-center justify-center rounded-full font-medium', bg, sz, className)}>{initials}</span>;
}

export function Tabs<T extends string>({ tabs, value, onChange }: { tabs: { id: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="bg-background-3 inline-flex flex-wrap gap-1 rounded-full p-1" role="tablist">
      {tabs.map((t) => (
        <button key={t.id} role="tab" aria-selected={value === t.id} onClick={() => onChange(t.id)}
          className={cx('text-tagline-3 cursor-pointer rounded-full px-4 py-1.5 font-medium transition-all', value === t.id ? 'bg-secondary text-white shadow-1' : 'text-secondary/70 hover:text-secondary')}>
          {t.label}
        </button>
      ))}
    </div>
  );
}

export function Btn({ children, onClick, variant = 'primary', className, href, disabled, size, type = 'button' }: { children: ReactNode; onClick?: () => void; variant?: 'primary' | 'ghost' | 'dark' | 'outline'; className?: string; href?: string; disabled?: boolean; size?: 'sm' | 'md' | 'lg'; type?: 'button' | 'submit' }) {
  const v = {
    primary: 'bg-gradient-to-r from-[#2563eb] to-[#1d4ed8] text-white shadow-[0_4px_14px_rgba(37,99,235,0.25)] hover:from-[#1d4ed8] hover:to-[#1e40af]',
    outline: 'bg-white text-[#1d4ed8] border border-blue-300 hover:bg-blue-50',
    dark: 'bg-secondary text-white hover:bg-[#2563eb]',
    ghost: 'bg-white text-secondary border border-stroke-3 hover:border-blue-400',
  }[variant];
  const cls = cx('text-tagline-3 inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full font-medium transition-colors disabled:opacity-50 disabled:cursor-default', size === 'sm' ? 'px-3 py-1.5' : size === 'lg' ? 'px-5 py-2.5' : 'px-4 py-2', v, className);
  if (href && !disabled) { return <a href={href} className={cls}>{children}</a>; }
  return <button type={type} disabled={disabled} onClick={onClick} className={cls}>{children}</button>;
}

export function Progress({ value, tone = 'violet' }: { value: number; tone?: 'violet' | 'green' | 'cyan' | 'amber' | 'rose' }) {
  const c = { violet: 'bg-primary-500', green: 'bg-[#7bc31a]', cyan: 'bg-[#2cc4d0]', amber: 'bg-blue-500', rose: 'bg-rose-500' }[tone];
  return (
    <div className="bg-background-4 h-2 overflow-hidden rounded-full">
      <div className={cx('h-full rounded-full transition-all duration-700', c)} style={{ width: `${value}%` }} />
    </div>
  );
}

export function Table({ head, children }: { head: string[]; children: ReactNode }) {
  return (
    <div className="-mx-2 overflow-x-auto">
      <table className="w-full min-w-[560px] text-left">
        <thead>
          <tr>{head.map((h) => <th key={h} className="text-tagline-3 text-secondary/50 px-2 pb-3 font-medium">{h}</th>)}</tr>
        </thead>
        <tbody className="divide-stroke-4 divide-y">{children}</tbody>
      </table>
    </div>
  );
}
export const Td = ({ children, className }: { children: ReactNode; className?: string }) => (
  <td className={cx('text-tagline-2 text-secondary px-2 py-3', className)}>{children}</td>
);
