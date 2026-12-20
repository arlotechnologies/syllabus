'use client';
import { ChevronLeft, ChevronRight, Search, X } from 'lucide-react';
import { ReactNode, useEffect } from 'react';
import { useSynced } from '@/lib/sync';
import { Avatar, Card, Pill, type Tone, cx } from './ui';

/** Page state saved to the database and synced live across tabs, devices and users (see lib/sync). */
export function useStored<T>(key: string, initial: T) {
  const [value, set] = useSynced<T>(key, initial);
  return [value, set] as const;
}

export const inputCls = 'text-tagline-2 w-full rounded-2xl border border-stroke-3 bg-white px-4 py-2.5 outline-none transition-colors focus:border-primary-400';

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-tagline-3 text-secondary font-medium">{label}</span>
      {children}
      {hint && <span className="text-tagline-3 block text-[11px]">{hint}</span>}
    </label>
  );
}

export function Toolbar({ q, setQ, placeholder, children }: { q: string; setQ: (v: string) => void; placeholder: string; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <label className="relative min-w-[220px] flex-1"><Search className="text-secondary/40 absolute top-1/2 left-4 size-4 -translate-y-1/2" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={placeholder} className="text-tagline-2 w-full rounded-full border border-stroke-3 bg-white py-2.5 pr-4 pl-11 outline-none focus:border-primary-400" /></label>
      {children}
    </div>
  );
}

export function Chips<T extends string>({ value, onChange, options }: { value: T; onChange: (v: T) => void; options: readonly T[] }) {
  return (
    <div className="flex flex-wrap gap-2">{options.map((o) => (
      <button key={o} onClick={() => onChange(o)} className={cx('text-tagline-3 cursor-pointer rounded-full border px-4 py-1.5 font-medium transition-colors', value === o ? 'border-secondary bg-secondary text-white' : 'border-stroke-3 bg-white text-secondary/70 hover:border-primary-400')}>{o}</button>
    ))}</div>
  );
}

export function Select({ value, onChange, options, label }: { value: string; onChange: (v: string) => void; options: readonly string[]; label: string }) {
  return (
    <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} className="text-tagline-3 text-secondary cursor-pointer rounded-full border border-stroke-3 bg-white px-3 py-2 outline-none focus:border-primary-400">
      {options.map((o) => <option key={o} value={o}>{o}</option>)}
    </select>
  );
}

export function Empty({ title, sub }: { title: string; sub?: string }) {
  return <Card className="py-12 text-center"><p className="text-tagline-1 text-secondary font-medium">{title}</p>{sub && <p className="mt-1">{sub}</p>}</Card>;
}

export type KItem = { id: string; col: string; title: string; sub: string; tag?: string };
export function Kanban({ columns, items, onMove }: { columns: { id: string; label: string; tone: Tone }[]; items: KItem[]; onMove: (id: string, col: string) => void }) {
  return (
    <div className="grid gap-4 overflow-x-auto pb-2" style={{ gridTemplateColumns: `repeat(${columns.length}, minmax(220px, 1fr))` }}>
      {columns.map((c, ci) => {
        const list = items.filter((i) => i.col === c.id);
        return (
          <div key={c.id} className="bg-background-3 rounded-3xl p-3">
            <div className="mb-3 flex items-center justify-between px-1"><Pill tone={c.tone}>{c.label}</Pill><span className="text-tagline-3">{list.length}</span></div>
            <div className="space-y-2.5">
              {list.map((i) => (
                <div key={i.id} className="shadow-1 rounded-2xl bg-white p-3">
                  <div className="flex items-start gap-2.5"><Avatar name={i.title} size="sm" /><div className="min-w-0 flex-1 leading-tight"><p className="text-tagline-2 text-secondary truncate font-medium">{i.title}</p><p className="text-[11px]">{i.sub}</p></div></div>
                  {i.tag && <Pill tone="gray" className="mt-2">{i.tag}</Pill>}
                  <div className="mt-3 flex justify-between">
                    <button aria-label="Move left" disabled={ci === 0} onClick={() => onMove(i.id, columns[ci - 1].id)} className="text-secondary/60 hover:text-primary-600 cursor-pointer disabled:opacity-25"><ChevronLeft className="size-4" /></button>
                    <button aria-label="Move right" disabled={ci === columns.length - 1} onClick={() => onMove(i.id, columns[ci + 1].id)} className="text-secondary/60 hover:text-primary-600 cursor-pointer disabled:opacity-25"><ChevronRight className="size-4" /></button>
                  </div>
                </div>
              ))}
              {list.length === 0 && <p className="text-tagline-3 py-4 text-center">Nothing here</p>}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** Download rows as a real CSV file from the browser. */
export function downloadCsv(name: string, rows: Record<string, string | number>[]) {
  if (!rows.length) {return;}
  const cols = Object.keys(rows[0]);
  const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const csv = [cols.join(','), ...rows.map((r) => cols.map((c) => esc(r[c])).join(','))].join('\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url; a.download = name; a.click();
  URL.revokeObjectURL(url);
}

/** Download plain text as a file from the browser. */
export function downloadText(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url; a.download = name; a.click();
  URL.revokeObjectURL(url);
}

export const uid = () => Math.random().toString(36).slice(2, 9);

/** Centered dialog. Closes on Escape or a click on the backdrop. */
export function Modal({ title, onClose, children, wide }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') {onClose();} };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-[80] flex items-start justify-center overflow-y-auto bg-[#14101f]/50 p-4 md:items-center" onMouseDown={(e) => { if (e.target === e.currentTarget) {onClose();} }}>
      <div role="dialog" aria-modal="true" aria-label={title} className={cx('shadow-2 w-full rounded-3xl bg-white p-5 md:p-6', wide ? 'max-w-[720px]' : 'max-w-[520px]')}>
        <div className="mb-4 flex items-start justify-between gap-3">
          <h2 className="!text-tagline-1 text-secondary !font-medium">{title}</h2>
          <button aria-label="Close" onClick={onClose} className="text-secondary/50 hover:text-secondary cursor-pointer rounded-lg p-1"><X className="size-4" /></button>
        </div>
        {children}
      </div>
    </div>
  );
}
