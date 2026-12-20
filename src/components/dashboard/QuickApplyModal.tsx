'use client';

import {
  calculateProfileCompletion,
  loadLocalCareerProfile,
  mapProfileToApplication,
  type CareerProfile,
} from '@/lib/careerProfile';
import { CheckCircle2, ExternalLink, ShieldCheck, Sparkles, X } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';

export default function QuickApplyModal({
  opportunityTitle,
  companyName,
  mode = 'direct',
  externalUrl,
  onClose,
}: {
  opportunityTitle: string;
  companyName: string;
  mode?: 'direct' | 'external';
  externalUrl?: string;
  onClose: () => void;
}) {
  const [profile] = useState<CareerProfile>(() => loadLocalCareerProfile());
  const [values, setValues] = useState<Record<string, string>>({});
  const [interestNote, setInterestNote] = useState('');
  const [consent, setConsent] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const completion = useMemo(() => calculateProfileCompletion(profile), [profile]);
  const mapped = useMemo(() => mapProfileToApplication(profile), [profile]);

  useEffect(() => {
    const initial: Record<string, string> = {};
    for (const f of mapped.fields) { initial[f.key] = f.value; }
    setValues(initial);
  }, [mapped]);

  const handleSubmit = () => {
    if (!consent) { return; }
    if (mode === 'external' && externalUrl) {
      window.open(externalUrl, '_blank', 'noopener,noreferrer');
    }
    setSubmitted(true);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Apply for ${opportunityTitle}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-xs"
      onClick={onClose}>
      <div
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-3 md:p-8"
        onClick={(e) => e.stopPropagation()}>
        <div className="mb-5 flex items-start justify-between gap-3 border-b border-stroke-4 pb-4">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#CCFBF1] px-2.5 py-0.5 text-[11px] font-semibold text-[#075E63]">
              <Sparkles className="size-3" /> Syllabus Quick Apply · Smart Auto-Fill
            </span>
            <h2 className="text-heading-5 mt-1.5 font-semibold text-secondary">{opportunityTitle}</h2>
            <p className="text-xs text-secondary/70">{companyName} · {mode === 'direct' ? 'Direct Syllabus Application' : 'External Employer Application'}</p>
          </div>
          <button type="button" aria-label="Close" onClick={onClose} className="cursor-pointer rounded-full border border-stroke-3 p-2 hover:bg-slate-100">
            <X className="size-4" />
          </button>
        </div>

        {submitted ? (
          <div className="space-y-4 py-6 text-center">
            <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
              <CheckCircle2 className="size-7" />
            </span>
            <h3 className="text-heading-5 font-semibold text-secondary">
              {mode === 'direct' ? 'Application Submitted' : 'External Application Opened'}
            </h3>
            <p className="mx-auto max-w-md text-sm text-secondary/75">
              {mode === 'direct'
                ? `Your profile snapshot (${mapped.autoFilledCount}/${mapped.totalRequired} required fields auto-filled) has been prepared for ${companyName}.`
                : 'Complete the final submission on the official employer portal. External redirects are tracked separately from confirmed submissions.'}
            </p>
            <button type="button" onClick={onClose} className="cursor-pointer rounded-full bg-[#0D9488] px-6 py-2.5 text-sm font-semibold text-white">
              Done
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-teal-200 bg-[#F0FDFA] px-4 py-3 text-xs">
              <span className="font-semibold text-[#075E63]">
                Auto-filled {mapped.autoFilledCount} of {mapped.totalRequired} required fields from your Career Profile ({completion.percent}% complete)
              </span>
              <Link href="/dashboard/student/profile" className="font-semibold text-[#0D9488] underline">
                Edit profile
              </Link>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {mapped.fields.map((f) => (
                <label key={f.key} className="block text-xs font-medium text-secondary">
                  <span className="flex items-center justify-between">
                    <span>{f.label}{f.required ? ' *' : ''}</span>
                    {f.autoFilled && <span className="text-[10px] font-semibold text-[#0D9488]">Auto-filled</span>}
                  </span>
                  <input
                    value={values[f.key] ?? ''}
                    onChange={(e) => setValues((prev) => ({ ...prev, [f.key]: e.target.value }))}
                    className="mt-1 w-full rounded-xl border border-stroke-3 bg-white px-3 py-2 text-xs text-secondary outline-none focus:border-[#0D9488]"
                    placeholder={f.autoFilled ? '' : `Enter ${f.label.toLowerCase()}`}
                  />
                </label>
              ))}
            </div>

            <label className="block text-xs font-medium text-secondary">
              Why are you interested in this role? (optional)
              <textarea
                rows={3}
                value={interestNote}
                onChange={(e) => setInterestNote(e.target.value)}
                placeholder="Share a quick highlight about a relevant project or skill."
                className="mt-1 w-full rounded-xl border border-stroke-3 bg-white p-3 text-xs outline-none focus:border-[#0D9488]"
              />
            </label>

            <label className="flex cursor-pointer items-start gap-2.5 rounded-2xl border border-stroke-3 bg-[#f8fafc] p-3.5 text-xs text-secondary/85">
              <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 size-4 accent-[#0D9488]" />
              <span>
                <ShieldCheck className="mr-1 inline size-3.5 text-[#0D9488]" />
                I confirm the information above is accurate and consent to sharing these selected fields with <strong>{companyName}</strong>.
              </span>
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={onClose} className="cursor-pointer rounded-full border border-stroke-3 px-4 py-2 text-xs font-semibold text-secondary">
                Cancel
              </button>
              <button
                type="button"
                disabled={!consent}
                onClick={handleSubmit}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#0D9488] px-6 py-2.5 text-xs font-semibold text-white transition hover:bg-[#075E63] disabled:opacity-45">
                {mode === 'external' ? <>Continue to Employer <ExternalLink className="size-3.5" /></> : 'Submit Quick Apply'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
