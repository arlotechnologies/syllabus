'use client';

import type { ContactSubmissionRecord, SubmissionStatus } from '@/lib/server/contactStore';
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  Inbox,
  Mail,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';

type ApiPayload = {
  ok?: boolean;
  backend?: 'postgres' | 'memory';
  counts?: {
    total: number;
    newCount: number;
    inReview: number;
    resolved: number;
    contact: number;
    newsletter: number;
    comment: number;
  };
  items?: ContactSubmissionRecord[];
  error?: string;
};

const STATUS_STYLE: Record<SubmissionStatus, string> = {
  new: 'bg-blue-50 text-blue-700 border-blue-200',
  in_review: 'bg-amber-50 text-amber-800 border-amber-200',
  resolved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

export default function AdminSubmissionsPage() {
  const [items, setItems] = useState<ContactSubmissionRecord[]>([]);
  const [counts, setCounts] = useState({ total: 0, newCount: 0, inReview: 0, resolved: 0, contact: 0, newsletter: 0, comment: 0 });
  const [backend, setBackend] = useState<'postgres' | 'memory'>('memory');
  const [kind, setKind] = useState('all');
  const [status, setStatus] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notesDraft, setNotesDraft] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams({ kind, status, q: search });
      const res = await fetch(`/api/contact?${qs.toString()}`, { cache: 'no-store' });
      const data = (await res.json().catch(() => ({}))) as ApiPayload;
      if (!res.ok || !data.ok) {
        setError(data.error ?? 'Could not load form submissions.');
        return;
      }
      setItems(data.items ?? []);
      if (data.counts) { setCounts(data.counts); }
      if (data.backend) { setBackend(data.backend); }
    } catch {
      setError('Network error loading submissions.');
    } finally {
      setLoading(false);
    }
  }, [kind, status, search]);

  useEffect(() => {
    void load();
  }, [load]);

  const setItemStatus = async (id: string, nextStatus: SubmissionStatus) => {
    try {
      const res = await fetch('/api/contact', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status: nextStatus, adminNote: notesDraft[id] }),
      });
      if (res.ok) { await load(); }
    } catch {
      setError('Failed to update status.');
    }
  };

  const removeItem = async (id: string) => {
    try {
      const res = await fetch(`/api/contact?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
      if (res.ok) { await load(); }
    } catch {
      setError('Failed to delete submission.');
    }
  };

  const exportCsv = () => {
    const esc = (v: string) => `"${v.replaceAll('"', '""')}"`;
    const rows = [
      ['ID', 'Kind', 'Status', 'Name', 'Email', 'Phone', 'Subject', 'Message', 'Admin Note', 'Created At'].join(','),
      ...items.map((i) =>
        [i.id, i.kind, i.status, i.name, i.email, i.phone, i.subject, i.message, i.adminNote, i.createdAt]
          .map((v) => esc(String(v ?? '')))
          .join(',')
      ),
    ];
    const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'syllabus-form-submissions.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#101828]">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <Link href="/dashboard/admin" className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50">
              <ArrowLeft className="h-4 w-4" /> Admin Home
            </Link>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#0D9488]">Admin Inbox</p>
              <p className="text-xs text-slate-500">Contact, newsletter &amp; comment submissions · Storage: {backend}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={exportCsv} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
              <Download className="h-3.5 w-3.5" /> Export CSV
            </button>
            <button type="button" onClick={() => void load()} className="inline-flex items-center gap-1.5 rounded-lg bg-[#075E63] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#064e52]">
              <RefreshCw className="h-3.5 w-3.5" /> Refresh
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
        {/* Live Counts */}
        <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <p className="text-xs text-slate-500">Total Submissions</p>
            <p className="mt-1 text-2xl font-bold text-[#101828]">{counts.total}</p>
          </div>
          <div className="rounded-2xl border border-blue-200 bg-blue-50/50 p-4">
            <p className="text-xs text-blue-700">New</p>
            <p className="mt-1 text-2xl font-bold text-blue-800">{counts.newCount}</p>
          </div>
          <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-4">
            <p className="text-xs text-amber-800">In Review</p>
            <p className="mt-1 text-2xl font-bold text-amber-900">{counts.inReview}</p>
          </div>
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4">
            <p className="text-xs text-emerald-700">Resolved</p>
            <p className="mt-1 text-2xl font-bold text-emerald-800">{counts.resolved}</p>
          </div>
        </section>

        {/* Filters */}
        <section className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, email, subject, message..."
              className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm focus:border-[#0D9488] focus:outline-none"
            />
          </div>
          <select value={kind} onChange={(e) => setKind(e.target.value)} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm">
            <option value="all">All Types</option>
            <option value="contact">Contact ({counts.contact})</option>
            <option value="newsletter">Newsletter ({counts.newsletter})</option>
            <option value="comment">Comment ({counts.comment})</option>
          </select>
          <select value={status} onChange={(e) => setStatus(e.target.value)} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm">
            <option value="all">All Statuses</option>
            <option value="new">New</option>
            <option value="in_review">In Review</option>
            <option value="resolved">Resolved</option>
          </select>
        </section>

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">{error}</div>
        )}

        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
            Loading submissions...
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <Inbox className="mx-auto h-10 w-10 text-slate-300" />
            <h2 className="mt-3 text-lg font-bold text-[#101828]">No form submissions yet</h2>
            <p className="mt-1 text-sm text-slate-600">
              Submit a message on <Link href="/contact-us" className="font-semibold text-[#0D9488] underline">/contact-us</Link> to see it appear here immediately.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {items.map((item) => (
              <article key={item.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold uppercase text-slate-700">{item.kind}</span>
                      <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold capitalize ${STATUS_STYLE[item.status]}`}>
                        {item.status.replace('_', ' ')}
                      </span>
                      <span className="text-xs text-slate-500">{new Date(item.createdAt).toLocaleString()}</span>
                    </div>
                    <h3 className="mt-2 text-lg font-bold text-[#101828]">{item.subject || `${item.kind} submission`}</h3>
                    <p className="mt-0.5 inline-flex items-center gap-2 text-xs text-slate-600">
                      <Mail className="h-3.5 w-3.5 text-[#0D9488]" />
                      <span>{item.name || 'Anonymous'} · <strong>{item.email}</strong>{item.phone ? ` · ${item.phone}` : ''}</span>
                    </p>
                  </div>
                  <button type="button" onClick={() => void removeItem(item.id)} className="rounded-lg border border-slate-200 p-2 text-slate-400 hover:border-rose-200 hover:text-rose-600" aria-label="Delete submission">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                {item.message && (
                  <p className="mt-3 whitespace-pre-wrap rounded-xl bg-slate-50 p-3 text-sm text-slate-700">{item.message}</p>
                )}

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <input
                    value={notesDraft[item.id] ?? item.adminNote}
                    onChange={(e) => setNotesDraft((prev) => ({ ...prev, [item.id]: e.target.value }))}
                    placeholder="Internal admin note..."
                    className="flex-1 min-w-[200px] rounded-lg border border-slate-200 px-3 py-1.5 text-xs focus:border-[#0D9488] focus:outline-none"
                  />
                  <button type="button" onClick={() => void setItemStatus(item.id, 'in_review')} className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-800 hover:bg-amber-100">
                    Mark In Review
                  </button>
                  <button type="button" onClick={() => void setItemStatus(item.id, 'resolved')} className="inline-flex items-center gap-1 rounded-lg bg-[#075E63] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#064e52]">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Resolve
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
