'use client';

import {
  ALL_INDUSTRIES,
  PRIMARY_CATEGORIES,
  type MentorshipCategory,
} from '@/lib/mentorship';
import { ArrowLeft, ArrowRight, CheckCircle2, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';

const STEPS = [
  'Personal info',
  'Professional profile',
  'Education',
  'Verification evidence',
  'Mentorship expertise',
  'Service & pricing',
  'Availability',
  'Payout & agreement',
];

const DRAFT_KEY = 'syllabus-mentor-application-draft';

const INITIAL = {
  applicantName: '',
  displayName: '',
  email: '',
  phone: '',
  country: 'India',
  city: '',
  timezone: 'Asia/Kolkata',
  languages: 'English, Hindi',
  headline: '',
  designation: '',
  organization: '',
  employmentType: 'Full-time',
  yearsExperience: 3,
  industry: 'Software development',
  bio: '',
  expertise: 'Python, System Design, Resume Review',
  linkedinUrl: '',
  githubUrl: '',
  portfolioUrl: '',
  highestQualification: 'BTech',
  institution: '',
  specialization: '',
  graduationYear: '2021',
  certifications: '',
  verificationType: 'Employment certificate or work email',
  evidenceSummary: '',
  categories: ['Career guidance', 'CV review'] as MentorshipCategory[],
  sampleServiceTitle: '1:1 Resume & Career Review',
  sampleServiceDuration: 30,
  sampleServicePriceInr: 299,
  meetingPlatform: 'Google Meet' as 'Google Meet' | 'Zoom' | 'Microsoft Teams',
  weeklyAvailability: 'Sat–Sun, 10:00 AM – 2:00 PM IST',
  accountHolderName: '',
  payoutMode: 'free_only' as 'free_only' | 'paid_kyc_pending',
  agreedTerms: false,
};

export default function MentorApplyPage() {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState(INITIAL);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(DRAFT_KEY);
      if (saved) { setForm((prev) => ({ ...prev, ...(JSON.parse(saved) as Partial<typeof INITIAL>) })); }
    } catch { /* ignore */ }
  }, []);

  useEffect(() => {
    try { window.localStorage.setItem(DRAFT_KEY, JSON.stringify(form)); } catch { /* ignore */ }
  }, [form]);

  const set = <K extends keyof typeof INITIAL>(k: K, v: (typeof INITIAL)[K]) =>
    setForm((prev) => ({ ...prev, [k]: v }));

  const toggleCat = (c: MentorshipCategory) =>
    setForm((prev) => ({
      ...prev,
      categories: prev.categories.includes(c)
        ? prev.categories.filter((x) => x !== c)
        : [...prev.categories, c],
    }));

  const submitApplication = async () => {
    setError('');
    if (!form.applicantName.trim() || !form.email.trim()) {
      setError('Complete your full legal name and email in Step 1.');
      setStep(0);
      return;
    }
    if (!form.agreedTerms) {
      setError('Please accept the mentor agreement, code of conduct, and privacy policy.');
      return;
    }
    setBusy(true);
    try {
      const res = await fetch('/api/mentorship/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          displayName: form.displayName.trim() || form.applicantName.trim(),
          languages: form.languages.split(',').map((s) => s.trim()).filter(Boolean),
          expertise: form.expertise.split(',').map((s) => s.trim()).filter(Boolean),
          submit: true,
        }),
      });
      const data = (await res.json()) as { application?: { id: string }; error?: string };
      if (!res.ok || !data.application) {
        setError(data.error || 'Could not submit application.');
        return;
      }
      setSubmittedId(data.application.id);
      try {
        window.localStorage.removeItem(DRAFT_KEY);
        window.localStorage.setItem('syllabus-mentor-last-app-id', data.application.id);
      } catch { /* ignore */ }
    } finally {
      setBusy(false);
    }
  };

  const inputCls = 'mt-1 w-full rounded-xl border border-stroke-3 bg-white px-3.5 py-2.5 text-sm text-secondary outline-none focus:border-blue-500';
  const labelCls = 'block text-xs font-medium text-secondary';

  if (submittedId) {
    return (
      <main className="main-container py-28 md:py-32">
        <div className="mx-auto max-w-2xl rounded-3xl border border-emerald-200 bg-emerald-50/70 p-8 text-center shadow-1">
          <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
            <CheckCircle2 className="size-7" />
          </span>
          <h1 className="text-heading-4 mt-4 font-semibold text-secondary">Application Submitted</h1>
          <p className="mt-3 text-sm leading-relaxed text-secondary/80">
            Your mentor application has been submitted successfully. The Syllabus verification team will review your professional profile and supporting documents. We aim to complete your initial review within <strong>48 hours</strong>.
          </p>
          <p className="mt-2 font-mono text-xs text-secondary/60">Application ID: {submittedId}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/mentor/application-status" className="inline-flex items-center rounded-full bg-gradient-to-r from-[#2563eb] to-[#1d4ed8] px-5 py-2.5 text-sm font-semibold text-white">
              Track verification status
            </Link>
            <Link href="/dashboard/admin/mentorship/applications" className="inline-flex items-center rounded-full border border-stroke-3 bg-white px-5 py-2.5 text-sm font-semibold text-secondary">
              View admin queue
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="main-container py-28 md:py-32">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
              <ShieldCheck className="size-3.5" /> Syllabus for Mentors · 48-Hour Verification
            </span>
            <h1 className="text-heading-3 mt-2 font-semibold text-secondary">Become a verified mentor</h1>
            <p className="mt-1 text-sm text-secondary/70">Drafts save automatically in your browser. Complete all 8 steps to submit for verification.</p>
          </div>
          <Link href="/mentors" className="text-sm font-medium text-blue-700 hover:underline">Browse mentors →</Link>
        </div>

        {/* Progress Bar & Step Pills */}
        <div className="rounded-3xl border border-stroke-3 bg-white p-5 space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold text-secondary">
            <span>Step {step + 1} of {STEPS.length}: {STEPS[step]}</span>
            <span className="text-blue-700">{Math.round(((step + 1) / STEPS.length) * 100)}%</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div className="h-full rounded-full bg-gradient-to-r from-[#2563eb] to-[#1d4ed8] transition-all" style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {STEPS.map((label, i) => (
              <button
                key={label}
                type="button"
                onClick={() => setStep(i)}
                className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-medium transition ${
                  i === step ? 'bg-blue-600 text-white' : i < step ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-secondary/65'
                }`}>
                {i + 1}. {label}
              </button>
            ))}
          </div>
        </div>

        {/* Form Body */}
        <section className="rounded-3xl border border-stroke-3 bg-white p-6 shadow-1 md:p-8 space-y-5">
          {step === 0 && (
            <div className="grid gap-4 sm:grid-cols-2">
              <label className={labelCls}>Full legal name *<input className={inputCls} value={form.applicantName} onChange={(e) => set('applicantName', e.target.value)} placeholder="e.g., Arjun Kumar" /></label>
              <label className={labelCls}>Professional display name *<input className={inputCls} value={form.displayName} onChange={(e) => set('displayName', e.target.value)} placeholder="Shown publicly to students" /></label>
              <label className={labelCls}>Verified email *<input type="email" className={inputCls} value={form.email} onChange={(e) => set('email', e.target.value)} placeholder="name@company.com" /></label>
              <label className={labelCls}>Mobile number *<input className={inputCls} value={form.phone} onChange={(e) => set('phone', e.target.value)} placeholder="+91 98XXXXXXXX" /></label>
              <label className={labelCls}>City *<input className={inputCls} value={form.city} onChange={(e) => set('city', e.target.value)} placeholder="Hyderabad" /></label>
              <label className={labelCls}>Country *<input className={inputCls} value={form.country} onChange={(e) => set('country', e.target.value)} /></label>
              <label className={labelCls}>Time zone *<input className={inputCls} value={form.timezone} onChange={(e) => set('timezone', e.target.value)} /></label>
              <label className={labelCls}>Languages (comma-separated) *<input className={inputCls} value={form.languages} onChange={(e) => set('languages', e.target.value)} /></label>
            </div>
          )}

          {step === 1 && (
            <div className="grid gap-4 sm:grid-cols-2">
              <label className={`${labelCls} sm:col-span-2`}>Professional headline *<input className={inputCls} value={form.headline} onChange={(e) => set('headline', e.target.value)} placeholder="Senior Engineer · AI Systems & Campus Hiring" /></label>
              <label className={labelCls}>Current designation *<input className={inputCls} value={form.designation} onChange={(e) => set('designation', e.target.value)} /></label>
              <label className={labelCls}>Current organization<input className={inputCls} value={form.organization} onChange={(e) => set('organization', e.target.value)} /></label>
              <label className={labelCls}>Years of experience *<input type="number" min={0} max={50} className={inputCls} value={form.yearsExperience} onChange={(e) => set('yearsExperience', Number(e.target.value) || 0)} /></label>
              <label className={labelCls}>Industry *
                <select className={inputCls} value={form.industry} onChange={(e) => set('industry', e.target.value)}>
                  {ALL_INDUSTRIES.map((i) => <option key={i}>{i}</option>)}
                </select>
              </label>
              <label className={`${labelCls} sm:col-span-2`}>Professional biography *<textarea rows={4} className={inputCls} value={form.bio} onChange={(e) => set('bio', e.target.value)} placeholder="Share your experience and how you help students." /></label>
              <label className={`${labelCls} sm:col-span-2`}>Technical / domain expertise (comma-separated) *<input className={inputCls} value={form.expertise} onChange={(e) => set('expertise', e.target.value)} /></label>
              <label className={labelCls}>LinkedIn URL<input className={inputCls} value={form.linkedinUrl} onChange={(e) => set('linkedinUrl', e.target.value)} placeholder="https://linkedin.com/in/..." /></label>
              <label className={labelCls}>GitHub / Portfolio URL<input className={inputCls} value={form.portfolioUrl} onChange={(e) => set('portfolioUrl', e.target.value)} placeholder="https://..." /></label>
            </div>
          )}

          {step === 2 && (
            <div className="grid gap-4 sm:grid-cols-2">
              <label className={labelCls}>Highest qualification *<input className={inputCls} value={form.highestQualification} onChange={(e) => set('highestQualification', e.target.value)} placeholder="BTech / MTech / MBA / PhD" /></label>
              <label className={labelCls}>Institution *<input className={inputCls} value={form.institution} onChange={(e) => set('institution', e.target.value)} placeholder="IIT / NIT / University" /></label>
              <label className={labelCls}>Specialization *<input className={inputCls} value={form.specialization} onChange={(e) => set('specialization', e.target.value)} placeholder="Computer Science / ECE" /></label>
              <label className={labelCls}>Graduation year *<input className={inputCls} value={form.graduationYear} onChange={(e) => set('graduationYear', e.target.value)} placeholder="2021" /></label>
              <label className={`${labelCls} sm:col-span-2`}>Professional certifications (optional)<input className={inputCls} value={form.certifications} onChange={(e) => set('certifications', e.target.value)} placeholder="AWS Solutions Architect, Cisco CCNA, Google Cloud..." /></label>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-blue-200 bg-blue-50/70 p-4 text-xs text-secondary/80">
                <strong>Document Security:</strong> Uploaded verification documents are stored encrypted in private object storage (Cloudflare R2 / S3) — never in Neon PostgreSQL or public profiles. Avoid uploading full Aadhaar numbers by default.
              </div>
              <label className={labelCls}>Primary verification method
                <select className={inputCls} value={form.verificationType} onChange={(e) => set('verificationType', e.target.value)}>
                  <option>Employment certificate or work email</option>
                  <option>Degree certificate / academic credential</option>
                  <option>Alumni verification</option>
                  <option>Independent portfolio &amp; client references</option>
                  <option>Student mentor college ID / enrollment proof</option>
                </select>
              </label>
              <label className={labelCls}>Evidence summary / credential verification link
                <textarea rows={3} className={inputCls} value={form.evidenceSummary} onChange={(e) => set('evidenceSummary', e.target.value)} placeholder="Provide a credential URL or note describing the evidence you will share with reviewers." />
              </label>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-3">
              <p className="text-sm font-medium text-secondary">Select the primary mentorship categories you offer:</p>
              <div className="grid gap-3 sm:grid-cols-2">
                {PRIMARY_CATEGORIES.map((c) => {
                  const active = form.categories.includes(c);
                  return (
                    <button
                      key={c}
                      type="button"
                      onClick={() => toggleCat(c)}
                      className={`cursor-pointer rounded-2xl border p-4 text-left text-sm font-semibold transition ${
                        active ? 'border-blue-500 bg-blue-50 text-blue-800' : 'border-stroke-3 bg-white text-secondary hover:border-blue-300'
                      }`}>
                      {active ? '✓ ' : ''}{c}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="grid gap-4 sm:grid-cols-2">
              <label className={`${labelCls} sm:col-span-2`}>First session title *<input className={inputCls} value={form.sampleServiceTitle} onChange={(e) => set('sampleServiceTitle', e.target.value)} /></label>
              <label className={labelCls}>Duration (minutes)
                <select className={inputCls} value={form.sampleServiceDuration} onChange={(e) => set('sampleServiceDuration', Number(e.target.value))}>
                  <option value={15}>15 minutes</option>
                  <option value={30}>30 minutes</option>
                  <option value={45}>45 minutes</option>
                  <option value={60}>60 minutes</option>
                </select>
              </label>
              <label className={labelCls}>Session price (INR, 0 for Free)<input type="number" min={0} className={inputCls} value={form.sampleServicePriceInr} onChange={(e) => set('sampleServicePriceInr', Math.max(0, Number(e.target.value) || 0))} /></label>
              <p className="text-xs text-secondary/65 sm:col-span-2">
                Platform commission defaults to 10% on paid sessions (0% on free mentorship). Price changes only affect future bookings.
              </p>
            </div>
          )}

          {step === 6 && (
            <div className="grid gap-4 sm:grid-cols-2">
              <label className={labelCls}>Preferred meeting platform
                <select className={inputCls} value={form.meetingPlatform} onChange={(e) => set('meetingPlatform', e.target.value as typeof INITIAL.meetingPlatform)}>
                  <option value="Google Meet">Google Meet</option>
                  <option value="Zoom">Zoom</option>
                  <option value="Microsoft Teams">Microsoft Teams</option>
                </select>
              </label>
              <label className={labelCls}>Recurring weekly availability<input className={inputCls} value={form.weeklyAvailability} onChange={(e) => set('weeklyAvailability', e.target.value)} /></label>
            </div>
          )}

          {step === 7 && (
            <div className="space-y-4">
              <label className={labelCls}>Payout preference
                <select className={inputCls} value={form.payoutMode} onChange={(e) => set('payoutMode', e.target.value as typeof INITIAL.payoutMode)}>
                  <option value="free_only">Free mentorship only (launch immediately)</option>
                  <option value="paid_kyc_pending">Paid sessions (complete payment-provider KYC later)</option>
                </select>
              </label>
              <label className={labelCls}>Account holder name (for future payout onboarding)<input className={inputCls} value={form.accountHolderName} onChange={(e) => set('accountHolderName', e.target.value)} placeholder="Matches your bank/KYC profile" /></label>
              <label className="flex cursor-pointer items-start gap-2.5 rounded-2xl border border-stroke-3 bg-[#f8fafc] p-4 text-xs text-secondary/85">
                <input type="checkbox" checked={form.agreedTerms} onChange={(e) => set('agreedTerms', e.target.checked)} className="mt-0.5 size-4 accent-blue-600" />
                <span>I agree to the <strong>Mentor Agreement</strong>, <strong>Code of Conduct</strong>, and <strong>Student Data Privacy Policy</strong>. I confirm all credentials listed are accurate.</span>
              </label>
            </div>
          )}

          {error && <p role="alert" className="rounded-xl bg-[#ffe4dc] px-4 py-2.5 text-xs font-medium text-[#b3361a]">{error}</p>}

          <div className="flex items-center justify-between border-t border-stroke-4 pt-4">
            <button
              type="button"
              disabled={step === 0}
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-stroke-3 bg-white px-4 py-2 text-xs font-semibold text-secondary disabled:opacity-40">
              <ArrowLeft className="size-3.5" /> Back
            </button>
            {step < STEPS.length - 1 ? (
              <button
                type="button"
                onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-gradient-to-r from-[#2563eb] to-[#1d4ed8] px-5 py-2 text-xs font-semibold text-white">
                Next step <ArrowRight className="size-3.5" />
              </button>
            ) : (
              <button
                type="button"
                disabled={busy}
                onClick={submitApplication}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-gradient-to-r from-[#2563eb] to-[#1d4ed8] px-6 py-2.5 text-xs font-semibold text-white disabled:opacity-50">
                {busy ? 'Submitting…' : 'Submit for 48h Review'}
              </button>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
