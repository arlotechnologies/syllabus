'use client';

import { Briefcase, CheckCircle2, Code2, Send, Sparkles, Users } from 'lucide-react';
import { FormEvent, useState } from 'react';
import RevealAnimation from '../animation/RevealAnimation';

const ROLES = [
  'Full-Stack Engineering',
  'AI / ML Engineering',
  'Product Design (UI/UX)',
  'Campus Partnerships',
  'Content & Curriculum',
  'Operations & Growth',
];

const Teams = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState(ROLES[0]);
  const [portfolio, setPortfolio] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [feedback, setFeedback] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (status === 'sending') { return; }
    setStatus('sending');
    setFeedback('');

    const fullMessage = [
      `Area of Interest: ${role}`,
      portfolio.trim() ? `Portfolio / LinkedIn / GitHub: ${portfolio.trim()}` : '',
      '',
      message.trim(),
    ]
      .filter((line) => line !== undefined)
      .join('\n')
      .trim();

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kind: 'contact',
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          subject: `Join Team Application — ${role}`,
          message: fullMessage,
          website,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setStatus('error');
        setFeedback(data.error ?? 'Could not submit your application. Please try again.');
        return;
      }
      setStatus('done');
      setFeedback('Application sent! Our team will review your details and reach out by email.');
      setName('');
      setEmail('');
      setPhone('');
      setPortfolio('');
      setMessage('');
    } catch {
      setStatus('error');
      setFeedback('Network error. Please check your connection and try again.');
    }
  };

  return (
    <section className="pt-28 pb-16 md:pt-32 md:pb-20 xl:pt-36 xl:pb-24">
      <RevealAnimation delay={0.1}>
        <div className="main-container overflow-hidden rounded-3xl border border-blue-100 bg-gradient-to-br from-[#F8FAFC] via-white to-[#EFF6FF] p-6 shadow-sm sm:p-10 lg:p-14">
          <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left Intro */}
            <div className="space-y-6 lg:col-span-5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
                <Users className="size-3.5" /> Join Our Team
              </span>
              <div className="space-y-3">
                <h2 className="text-heading-3 md:text-heading-2 text-[#0F172A]">
                  Help us build the future of campus careers in India.
                </h2>
                <p className="text-tagline-1 text-secondary/75">
                  We are building Syllabus India alongside engineers, designers, educators, and campus builders who care deeply about student outcomes. Send us a note and tell us what you would love to build with us.
                </p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                {[
                  { icon: Code2, title: 'Ship real product fast', desc: 'Work directly on Syllabus AI, Compiler, Career ID, and placement tools.' },
                  { icon: Briefcase, title: 'Student-first mission', desc: 'Every feature removes friction from internships, resumes, and verified hiring.' },
                  { icon: Sparkles, title: 'Flexible collaboration', desc: 'Open to full-time builders, interns, mentors, and campus contributors.' },
                ].map(({ icon: Icon, title, desc }) => (
                  <div key={title} className="flex items-start gap-3 rounded-2xl border border-stroke-4 bg-white p-4">
                    <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
                      <Icon className="size-4.5" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-[#0F172A]">{title}</p>
                      <p className="text-xs text-slate-600">{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Real Application Form */}
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-md sm:p-8 lg:col-span-7">
              <h3 className="text-heading-5 font-semibold text-[#0F172A]">Send your application</h3>
              <p className="text-tagline-2 mt-1 text-slate-500">
                Submissions are stored securely in the Syllabus Admin Submissions inbox.
              </p>

              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                {/* Honeypot */}
                <input
                  type="text"
                  name="website"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  className="hidden"
                />

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block text-sm font-medium text-[#0F172A]">
                    Full Name *
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your full name"
                      className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-[#2563EB] focus:bg-white focus:outline-none"
                    />
                  </label>
                  <label className="block text-sm font-medium text-[#0F172A]">
                    Email Address *
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@domain.com"
                      className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-[#2563EB] focus:bg-white focus:outline-none"
                    />
                  </label>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block text-sm font-medium text-[#0F172A]">
                    Phone Number
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 ..."
                      className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-[#2563EB] focus:bg-white focus:outline-none"
                    />
                  </label>
                  <label className="block text-sm font-medium text-[#0F172A]">
                    Team / Area of Interest *
                    <select
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-[#2563EB] focus:bg-white focus:outline-none"
                    >
                      {ROLES.map((r) => (
                        <option key={r} value={r}>{r}</option>
                      ))}
                    </select>
                  </label>
                </div>

                <label className="block text-sm font-medium text-[#0F172A]">
                  Portfolio, GitHub, or LinkedIn URL
                  <input
                    type="url"
                    value={portfolio}
                    onChange={(e) => setPortfolio(e.target.value)}
                    placeholder="https://github.com/username or https://linkedin.com/in/..."
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-[#2563EB] focus:bg-white focus:outline-none"
                  />
                </label>

                <label className="block text-sm font-medium text-[#0F172A]">
                  Tell us about yourself &amp; what you want to build *
                  <textarea
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share your skills, projects, availability, or why you'd like to join Syllabus India..."
                    className="mt-1.5 w-full resize-none rounded-xl border border-slate-300 bg-slate-50 p-3.5 text-sm focus:border-[#2563EB] focus:bg-white focus:outline-none"
                  />
                </label>

                {feedback && (
                  <div
                    role={status === 'error' ? 'alert' : 'status'}
                    className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium ${
                      status === 'error'
                        ? 'border-red-200 bg-red-50 text-red-700'
                        : 'border-emerald-200 bg-emerald-50 text-emerald-800'
                    }`}
                  >
                    {status === 'done' && <CheckCircle2 className="size-4 shrink-0" />}
                    <span>{feedback}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={status === 'sending'}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#2563EB] to-[#4F46E5] px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:opacity-95 disabled:opacity-60"
                >
                  <Send className="size-4" />
                  {status === 'sending' ? 'Sending application...' : 'Send Application'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </RevealAnimation>
    </section>
  );
};

Teams.displayName = 'Teams';
export default Teams;
