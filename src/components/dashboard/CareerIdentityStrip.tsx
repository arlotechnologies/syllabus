'use client';

import { calculateProfileCompletion, loadLocalCareerProfile } from '@/lib/careerProfile';
import { ArrowRight, CalendarDays, ShieldCheck, Sparkles, Users } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import QuickApplyModal from './QuickApplyModal';

export default function CareerIdentityStrip() {
  const [percent, setPercent] = useState(0);
  const [status, setStatus] = useState('Getting started');
  const [quickOpen, setQuickOpen] = useState(false);

  useEffect(() => {
    const p = loadLocalCareerProfile();
    const res = calculateProfileCompletion(p);
    setPercent(res.percent);
    setStatus(res.status);
  }, []);

  return (
    <>
      <section className="mb-8 grid gap-4 lg:grid-cols-12">
        <div className="flex flex-col justify-between gap-4 rounded-3xl border border-teal-200/80 bg-gradient-to-r from-[#F0FDFA] via-white to-white p-5 shadow-1 sm:flex-row sm:items-center lg:col-span-8">
          <div className="space-y-2 flex-1">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#CCFBF1] px-3 py-0.5 text-[11px] font-semibold text-[#075E63]">
              <ShieldCheck className="size-3.5" /> Syllabus Career ID · {status}
            </span>
            <h2 className="text-tagline-1 font-semibold text-[#101828]">
              One profile. One identity. Smart Auto-Fill across internships, events &amp; mentorship.
            </h2>
            <div className="flex items-center gap-3">
              <div className="h-2.5 flex-1 max-w-sm overflow-hidden rounded-full bg-teal-100">
                <div className="h-full rounded-full bg-[#0D9488] transition-all" style={{ width: `${percent}%` }} />
              </div>
              <span className="text-xs font-bold text-[#075E63] tabular-nums">{percent}%</span>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/dashboard/student/profile"
              className="inline-flex items-center gap-1.5 rounded-full border border-teal-300 bg-white px-4 py-2 text-xs font-semibold text-[#075E63] hover:bg-[#F0FDFA]">
              Update Profile
            </Link>
            <button
              type="button"
              onClick={() => setQuickOpen(true)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#0D9488] px-4 py-2 text-xs font-semibold text-white hover:bg-[#075E63]">
              <Sparkles className="size-3.5" /> Try Quick Apply
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 lg:col-span-4">
          <Link href="/mentors" className="flex flex-col justify-between rounded-3xl border border-stroke-3 bg-white p-4 shadow-1 transition hover:border-[#0D9488]">
            <Users className="size-5 text-[#0D9488]" />
            <div>
              <p className="mt-2 text-xs font-semibold text-[#101828]">Verified Mentors</p>
              <p className="inline-flex items-center gap-1 text-[11px] text-[#0D9488]">Find guidance <ArrowRight className="size-3" /></p>
            </div>
          </Link>
          <Link href="/events" className="flex flex-col justify-between rounded-3xl border border-stroke-3 bg-white p-4 shadow-1 transition hover:border-[#0D9488]">
            <CalendarDays className="size-5 text-[#0D9488]" />
            <div>
              <p className="mt-2 text-xs font-semibold text-[#101828]">Events &amp; Drives</p>
              <p className="inline-flex items-center gap-1 text-[11px] text-[#0D9488]">Explore live <ArrowRight className="size-3" /></p>
            </div>
          </Link>
        </div>
      </section>

      {quickOpen && (
        <QuickApplyModal
          opportunityTitle="Software Engineering Internship"
          companyName="Verified Syllabus Employer"
          mode="direct"
          onClose={() => setQuickOpen(false)}
        />
      )}
    </>
  );
}
