'use client';

import { AlertCircle, Award, CheckCircle2, Clock, Compass, Download, ExternalLink, Eye, FileText, Globe, LayoutGrid, List, MapPin, MessageSquare, Plus, Search, ShieldCheck, Trash2, Video, X, Zap } from 'lucide-react';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { formatDay, useApplications } from './applicationStore';
import { Btn, Card, cx } from './ui';

// ── Application Stage Definitions ──────────────────────────────────────────
export type AppStage = 'applied' | 'review' | 'assessment' | 'interview' | 'offer' | 'rejected';

export interface StageConfig {
  id: AppStage;
  label: string;
  stepNumber: number;
  badgeTone: 'gray' | 'cyan' | 'yellow' | 'violet' | 'green' | 'red';
  bgColor: string;
  borderColor: string;
  textColor: string;
  iconBg: string;
  description: string;
}

export const STAGES: Record<AppStage, StageConfig> = {
  applied: {
    id: 'applied',
    label: 'Applied',
    stepNumber: 1,
    badgeTone: 'cyan',
    bgColor: 'bg-cyan-50/70',
    borderColor: 'border-cyan-200',
    textColor: 'text-cyan-800',
    iconBg: 'bg-cyan-600',
    description: 'Application successfully transmitted to recruiter portal',
  },
  review: {
    id: 'review',
    label: 'Under Review',
    stepNumber: 2,
    badgeTone: 'yellow',
    bgColor: 'bg-blue-50/70',
    borderColor: 'border-blue-200',
    textColor: 'text-blue-800',
    iconBg: 'bg-blue-600',
    description: 'Recruiter and hiring manager reviewing ATS profile & portfolio',
  },
  assessment: {
    id: 'assessment',
    label: 'Assessment',
    stepNumber: 3,
    badgeTone: 'violet',
    bgColor: 'bg-purple-50/70',
    borderColor: 'border-purple-200',
    textColor: 'text-purple-800',
    iconBg: 'bg-purple-600',
    description: 'Online coding challenge / technical take-home assignment',
  },
  interview: {
    id: 'interview',
    label: 'Interview',
    stepNumber: 4,
    badgeTone: 'violet',
    bgColor: 'bg-indigo-50/70',
    borderColor: 'border-indigo-200',
    textColor: 'text-indigo-800',
    iconBg: 'bg-indigo-600',
    description: 'Live technical rounds, system design, or behavioral panels',
  },
  offer: {
    id: 'offer',
    label: 'Offer Extended',
    stepNumber: 5,
    badgeTone: 'green',
    bgColor: 'bg-emerald-50/80',
    borderColor: 'border-emerald-300',
    textColor: 'text-emerald-800',
    iconBg: 'bg-emerald-600',
    description: 'Official offer letter received with verified stipend & PPO terms',
  },
  rejected: {
    id: 'rejected',
    label: 'Archived',
    stepNumber: 0,
    badgeTone: 'red',
    bgColor: 'bg-rose-50/70',
    borderColor: 'border-rose-200',
    textColor: 'text-rose-800',
    iconBg: 'bg-rose-600',
    description: 'Application cycle closed or deferred for future batches',
  },
};

// ── Application Record Interface ───────────────────────────────────────────
export interface ApplicationItem {
  id: string;
  jobId: string;
  company: string;
  title: string;
  logoType: 'google' | 'razorpay' | 'swiggy' | 'microsoft' | 'atlassian' | 'ario' | 'flipkart' | 'zomato' | 'uber' | 'default';
  location: string;
  workMode?: 'Remote' | 'Hybrid' | 'On-site';
  compensation: string;
  compensationNum: number;
  stage: AppStage;
  appliedDate: string;
  lastUpdated: string;
  source: 'Syllabus Portal' | 'Greenhouse' | 'Campus Drive' | 'External' | 'Himalayas';
  atsScore?: number;
  resumeUsed?: string;
  nextStep?: {
    action: string;
    dueDate: string;
    type: 'interview' | 'test' | 'decision' | 'document';
    meetingLink?: string;
  };
  interviewer?: {
    name: string;
    role: string;
    linkedin?: string;
  };
  timeline: {
    stage: AppStage;
    date: string;
    note: string;
  }[];
  notes: string;
  offerDetails?: {
    monthlyStipend: string;
    ppoCtc: string;
    joiningDate: string;
    validTill: string;
    perks: string[];
  };
}

// ── Initial High-Realism Seed Data ─────────────────────────────────────────
const INITIAL_APPLICATIONS: ApplicationItem[] = [
  {
    id: 'app-101',
    jobId: 'int-2',
    company: 'Google',
    title: 'Software Engineering Intern',
    logoType: 'google',
    location: 'Bengaluru / Hyderabad',
    workMode: 'Hybrid',
    compensation: '₹1,10,000 / mo',
    compensationNum: 110000,
    stage: 'interview',
    appliedDate: '10 Nov 2026',
    lastUpdated: '21 Nov 2026',
    source: 'Syllabus Portal',
    atsScore: 96,
    resumeUsed: 'Arjun_Mehta_SWE_Resume_2026.pdf',
    nextStep: {
      action: 'Technical Round 2: Distributed Systems & Concurrency',
      dueDate: 'Tomorrow, 2:30 PM IST',
      type: 'interview',
      meetingLink: 'https://meet.google.com/abc-swe-goog',
    },
    interviewer: {
      name: 'Rohan Deshmukh',
      role: 'Staff Software Engineer, Google Cloud Core',
    },
    timeline: [
      { stage: 'applied', date: '10 Nov 2026', note: 'Verified application submitted through Syllabus Campus Portal.' },
      { stage: 'review', date: '14 Nov 2026', note: 'ATS score 96% cleared. Shortlisted by university campus recruiter.' },
      { stage: 'assessment', date: '17 Nov 2026', note: 'Google Online Challenge completed (2/2 DSA problems solved with optimal time complexity).' },
      { stage: 'interview', date: '21 Nov 2026', note: 'Technical Round 1 passed. Commended on tree traversal & graph algorithms.' },
    ],
    notes: 'Focus on distributed cache invalidation strategies and mutex locking for tomorrow round.',
  },
  {
    id: 'app-102',
    jobId: 'int-4',
    company: 'Razorpay',
    title: 'Backend Engineering Intern',
    logoType: 'razorpay',
    location: 'Bengaluru / Remote',
    workMode: 'Remote',
    compensation: '₹60,000 / mo',
    compensationNum: 60000,
    stage: 'offer',
    appliedDate: '04 Nov 2026',
    lastUpdated: '20 Nov 2026',
    source: 'Greenhouse',
    atsScore: 93,
    resumeUsed: 'Arjun_Mehta_Backend_Go_Resume.pdf',
    nextStep: {
      action: 'Sign and return official offer acceptance contract',
      dueDate: '26 Nov 2026 (4 days left)',
      type: 'document',
    },
    interviewer: {
      name: 'Priyanka Sen',
      role: 'Engineering Manager, Merchant Payments',
    },
    timeline: [
      { stage: 'applied', date: '04 Nov 2026', note: 'Applied via Greenhouse direct ATS endpoint.' },
      { stage: 'review', date: '08 Nov 2026', note: 'Shortlisted for take-home Go microservices assignment.' },
      { stage: 'assessment', date: '12 Nov 2026', note: 'Submitted Redis & Kafka idempotent payment webhook repository.' },
      { stage: 'interview', date: '16 Nov 2026', note: 'Deep-dive architectural review with Principal Architect.' },
      { stage: 'offer', date: '20 Nov 2026', note: 'Official offer letter received! PPO evaluation post 6 months at ₹22 LPA.' },
    ],
    notes: 'Pre-placement conversion criteria is 88%. ₹30,000 home office setup allowance included.',
    offerDetails: {
      monthlyStipend: '₹60,000 / mo',
      ppoCtc: '₹22,00,000 / yr',
      joiningDate: '05 Jan 2027',
      validTill: '26 Nov 2026',
      perks: ['₹30k WFH Setup Reimbursement', 'Medical Insurance Cover', 'Gym & Wellness Pass', 'Book Allowance'],
    },
  },
  {
    id: 'app-103',
    jobId: 'int-3',
    company: 'Swiggy',
    title: 'Data Analytics Intern',
    logoType: 'swiggy',
    location: 'Bengaluru',
    workMode: 'On-site',
    compensation: '₹45,000 / mo',
    compensationNum: 45000,
    stage: 'assessment',
    appliedDate: '15 Nov 2026',
    lastUpdated: '19 Nov 2026',
    source: 'Syllabus Portal',
    atsScore: 89,
    resumeUsed: 'Arjun_Mehta_Data_Analytics.pdf',
    nextStep: {
      action: 'Complete HackerEarth SQL & Python Analytics Test',
      dueDate: '24 Nov 2026, 11:59 PM',
      type: 'test',
      meetingLink: 'https://hackerearth.com/swiggy-analytics-challenge',
    },
    timeline: [
      { stage: 'applied', date: '15 Nov 2026', note: 'Application received for Instamart Analytics team.' },
      { stage: 'review', date: '18 Nov 2026', note: 'Shortlisted based on Kaggle & Tableau portfolio projects.' },
      { stage: 'assessment', date: '19 Nov 2026', note: 'HackerEarth assessment invitation dispatched to student.' },
    ],
    notes: 'Revise window functions (ROW_NUMBER, DENSE_RANK, LAG/LEAD) and retention cohort queries.',
  },
  {
    id: 'app-104',
    jobId: 'int-1',
    company: 'Ario Technologies',
    title: 'AI/ML Intern',
    logoType: 'ario',
    location: 'Bengaluru / Remote',
    workMode: 'Remote',
    compensation: '₹35,000 / mo',
    compensationNum: 35000,
    stage: 'review',
    appliedDate: '18 Nov 2026',
    lastUpdated: '19 Nov 2026',
    source: 'Syllabus Portal',
    atsScore: 94,
    resumeUsed: 'Arjun_Mehta_SWE_Resume_2026.pdf',
    nextStep: {
      action: 'Recruiter review & profile screening underway',
      dueDate: 'Expected feedback: 24 Nov',
      type: 'decision',
    },
    timeline: [
      { stage: 'applied', date: '18 Nov 2026', note: 'Applied via 1-Click verified application on Syllabus Portal.' },
      { stage: 'review', date: '19 Nov 2026', note: 'Assigned to Lead AI Researcher for portfolio evaluation.' },
    ],
    notes: 'Highlighted Hugging Face RAG pipeline repository in application notes.',
  },
  {
    id: 'app-105',
    jobId: 'int-5',
    company: 'Microsoft',
    title: 'Cloud & DevOps Intern',
    logoType: 'microsoft',
    location: 'Hyderabad',
    workMode: 'Hybrid',
    compensation: '₹85,000 / mo',
    compensationNum: 85000,
    stage: 'interview',
    appliedDate: '08 Nov 2026',
    lastUpdated: '18 Nov 2026',
    source: 'Campus Drive',
    atsScore: 91,
    resumeUsed: 'Arjun_Mehta_SWE_Resume_2026.pdf',
    nextStep: {
      action: 'System Architecture & Docker/Kubernetes discussion',
      dueDate: '27 Nov 2026, 4:00 PM IST',
      type: 'interview',
      meetingLink: 'https://teams.microsoft.com/l/meetup-join/msft-cloud',
    },
    interviewer: {
      name: 'Aditya Varma',
      role: 'Principal Cloud Solution Architect, Azure',
    },
    timeline: [
      { stage: 'applied', date: '08 Nov 2026', note: 'Applied during University Annual Tech Placement Drive.' },
      { stage: 'review', date: '12 Nov 2026', note: 'CGPA eligibility 8.4 verified by TPO office.' },
      { stage: 'assessment', date: '15 Nov 2026', note: 'Cleared Microsoft Codility assessment with 100% score.' },
      { stage: 'interview', date: '18 Nov 2026', note: 'Round 1 cleared. Scheduled for Round 2 Architectural review.' },
    ],
    notes: 'Review Azure Virtual Networks, Kubernetes ingress controllers, and Terraform state management.',
  },
];

// ── Company Logo Renderer ──────────────────────────────────────────────────
function AppCompanyLogo({ type, name }: { type: ApplicationItem['logoType']; name: string }) {
  switch (type) {
    case 'google':
      return (
        <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-white border border-slate-200/90 shadow-2xs">
          <svg className="size-6.5" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
            <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24Z" />
            <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.14-1.55.38-2.27V6.58H1.25C.45 8.18 0 10.04 0 12s.45 3.82 1.25 5.42l4.03-3.15Z" />
            <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98Z" />
          </svg>
        </span>
      );
    case 'swiggy':
      return (
        <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#fc8019] to-[#e26900] text-white shadow-2xs font-bold">
          <svg className="size-6.5" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 14.5c0 .83-.67 1.5-1.5 1.5S10 17.33 10 16.5V11c0-.83.67-1.5 1.5-1.5s1.5.67 1.5 1.5v5.5zm1.5-7.5c0-.83.67-1.5 1.5-1.5s1.5.67 1.5 1.5v3c0 .83-.67 1.5-1.5 1.5s-1.5-.67-1.5-1.5V9z" />
          </svg>
        </span>
      );
    case 'microsoft':
      return (
        <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-white border border-slate-200/90 shadow-2xs">
          <div className="grid grid-cols-2 gap-1 size-5.5">
            <span className="bg-[#f25022] rounded-xs" />
            <span className="bg-[#7fba00] rounded-xs" />
            <span className="bg-[#00a4ef] rounded-xs" />
            <span className="bg-[#ffb900] rounded-xs" />
          </div>
        </span>
      );
    case 'razorpay':
      return (
        <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0c2340] to-[#02042b] text-white shadow-2xs">
          <span className="bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent font-black text-xl">R</span>
        </span>
      );
    case 'ario':
      return (
        <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-black text-white shadow-2xs font-extrabold text-lg">
          A
        </span>
      );
    default:
      return (
        <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary-100 text-primary-700 font-extrabold text-base border border-primary-200 shadow-2xs">
          {name.slice(0, 2).toUpperCase()}
        </span>
      );
  }
}

// ── Main StudentApplications Component ─────────────────────────────────────
export default function StudentApplications() {
  const { items: applications, live, loading, loadError, add, update, remove } = useApplications(INITIAL_APPLICATIONS);

  const [filterStage, setFilterStage] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'list' | 'kanban'>('list');
  const [selectedApp, setSelectedApp] = useState<ApplicationItem | null>(null);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [offerShieldModal, setOfferShieldModal] = useState<ApplicationItem | null>(null);
  const [notesDraft, setNotesDraft] = useState('');
  const [toast, setToast] = useState<{ text: string; failed: boolean } | null>(null);

  const showToast = (text: string, failed = false) => {
    setToast({ text, failed });
    setTimeout(() => setToast(null), failed ? 7000 : 3500);
  };

  // Pipeline Metrics
  const metrics = useMemo(() => {
    const total = applications.length;
    const active = applications.filter(a => a.stage !== 'rejected' && a.stage !== 'offer').length;
    const interviews = applications.filter(a => a.stage === 'interview').length;
    const offers = applications.filter(a => a.stage === 'offer').length;
    const best = applications.reduce<ApplicationItem | null>(
      (top, a) => (a.compensationNum > (top?.compensationNum ?? 0) ? a : top), null,
    );
    return { total, active, interviews, offers, topCompensation: best?.compensation ?? '—' };
  }, [applications]);

  // Filtered List
  const filteredApps = useMemo(() => {
    return applications.filter(app => {
      if (filterStage !== 'all' && app.stage !== filterStage) {return false;}
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = app.title.toLowerCase().includes(q);
        const matchComp = app.company.toLowerCase().includes(q);
        const matchMode = Boolean(app.workMode?.toLowerCase().includes(q));
        const matchLoc = app.location.toLowerCase().includes(q);
        if (!matchTitle && !matchComp && !matchMode && !matchLoc) {return false;}
      }
      return true;
    });
  }, [applications, filterStage, searchQuery]);

  // Save a changed entry and keep the open drawer in step with the outcome
  const saveChange = async (item: ApplicationItem, done: string) => {
    const previous = applications.find(a => a.id === item.id);
    setSelectedApp(open => (open?.id === item.id ? item : open));
    const error = await update(item);
    if (error && previous) { setSelectedApp(open => (open?.id === item.id ? previous : open)); }
    showToast(error || done, Boolean(error));
  };

  // Stage Advancement
  const updateAppStage = (appId: string, newStage: AppStage) => {
    const item = applications.find(a => a.id === appId);
    if (!item) { return; }
    const date = formatDay(new Date());
    void saveChange(
      {
        ...item,
        stage: newStage,
        lastUpdated: date,
        timeline: [...item.timeline, { stage: newStage, date, note: `Status updated to ${STAGES[newStage].label}.` }],
      },
      `Application moved to ${STAGES[newStage].label}!`,
    );
  };

  // Delete / Archive Application
  const handleDeleteApp = async (appId: string) => {
    const item = applications.find(a => a.id === appId);
    if (!item || !confirm('Are you sure you want to remove this application from your tracker?')) { return; }
    const error = await remove(item);
    if (!error) { setSelectedApp(open => (open?.id === appId ? null : open)); }
    showToast(error || 'Application removed from tracker.', Boolean(error));
  };

  // Save Notes
  const handleSaveNotes = () => {
    const item = applications.find(a => a.id === selectedApp?.id);
    if (item) { void saveChange({ ...item, notes: notesDraft }, 'Interview notes saved successfully.'); }
  };

  // Handle New External Application Creation
  const handleCreateExternalApp = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);

    const compName = (formData.get('company') as string) || 'Company';
    const roleTitle = (formData.get('title') as string) || 'Software Engineer';
    const compMode = (formData.get('workMode') as any) || 'Remote';
    const compLoc = (formData.get('location') as string) || 'Bengaluru';
    const stipendStr = (formData.get('stipend') as string) || '₹40,000 / mo';
    const sourceStr = (formData.get('source') as any) || 'External';

    const jobId = `ext-${Date.now()}`;
    const today = formatDay(new Date());
    const newApp: ApplicationItem = {
      id: jobId,
      jobId,
      company: compName,
      title: roleTitle,
      logoType: 'default',
      location: compLoc,
      workMode: compMode,
      compensation: stipendStr,
      compensationNum: Number(stipendStr.replace(/,/g, '').match(/\d+(\.\d+)?/)?.[0] ?? 0),
      stage: 'applied',
      appliedDate: today,
      lastUpdated: today,
      source: sourceStr,
      timeline: [
        { stage: 'applied', date: today, note: `Tracked externally from ${sourceStr}.` },
      ],
      notes: (formData.get('notes') as string) || '',
    };

    const error = await add(newApp);
    if (!error) { setAddModalOpen(false); }
    showToast(error || `Added ${compName} - ${roleTitle} to tracker!`, Boolean(error));
  };

  // Export CSV Report
  const handleExportCSV = () => {
    const headers = ['Company', 'Role', 'Stage', 'Compensation', 'Work Mode', 'Applied Date', 'Source', 'ATS Score'];
    const rows = applications.map(a => [
      `"${a.company}"`,
      `"${a.title}"`,
      `"${STAGES[a.stage].label}"`,
      `"${a.compensation}"`,
      `"${a.workMode ?? ''}"`,
      `"${a.appliedDate}"`,
      `"${a.source}"`,
      `"${a.atsScore === undefined ? '' : `${a.atsScore}%`}"`,
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Syllabus_Applications_Report_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Placement report downloaded successfully.');
  };

  return (
    <div className="space-y-6 pb-12">
      {/* ── Toast Notification ── */}
      {toast && (
        <div role={toast.failed ? 'alert' : 'status'} className="fixed bottom-6 right-6 z-[70] flex max-w-sm items-center gap-2.5 rounded-2xl bg-secondary text-white px-5 py-3 shadow-2xl border border-white/20 animate-in slide-in-from-bottom-3 duration-200 text-xs font-semibold">
          {toast.failed ? <AlertCircle className="size-4 shrink-0 text-rose-400" /> : <CheckCircle2 className="size-4 shrink-0 text-emerald-400" />}
          <span>{toast.text}</span>
        </div>
      )}

      {loadError && (
        <p role="alert" className="text-tagline-2 rounded-xl bg-[#ffe4dc] px-3 py-2 !text-[#b3361a]">{loadError}</p>
      )}

      {/* ── 1. Page Header with Actions ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="badge badge-yellow-v2">Career OS Pipeline</span>
            <span className="rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-extrabold px-2.5 py-0.5 inline-flex items-center gap-1">
              <span className="size-1.5 rounded-full bg-emerald-600 animate-pulse" />
              {live ? 'Live Sync Active' : 'Sample Data'}
            </span>
          </div>
          <h1 className="text-heading-4 sm:text-heading-3 font-extrabold text-secondary tracking-tight">
            My Applications
          </h1>
          <p className="text-tagline-2 text-secondary/70 mt-0.5">
            Centralized hiring cockpit: real-time ATS status, interview schedules, recruiter contacts, and offer letters.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={handleExportCSV}
            className="inline-flex items-center gap-2 rounded-full border border-stroke-3 bg-white px-4 py-2.5 text-xs font-bold text-secondary hover:bg-slate-50 hover:border-primary-300 transition-all shadow-2xs cursor-pointer"
            title="Download CSV for University Placement Officer"
          >
            <Download className="size-4 text-secondary/60" />
            <span className="hidden sm:inline">Export Report</span>
          </button>

          <Link
            href="/dashboard/student/internships"
            className="inline-flex items-center gap-1.5 rounded-full border border-primary-200 bg-primary-50 px-4 py-2.5 text-xs font-bold text-primary-700 hover:bg-primary-100 transition-colors shadow-2xs"
          >
            <Compass className="size-4 text-primary-600" />
            <span>Internship Portal</span>
          </Link>

          <button
            onClick={() => setAddModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-primary-600 to-violet-600 px-5 py-2.5 text-xs font-extrabold text-white shadow-[0_8px_20px_-6px_rgba(134,79,254,.7)] hover:shadow-lg hover:-translate-y-0.5 transition-all cursor-pointer"
          >
            <Plus className="size-4" />
            <span>Track Application</span>
          </button>
        </div>
      </div>

      {/* ── 2. Top Metric KPI Strip ── */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <Card className="p-4.5 flex items-center gap-3.5 hover:border-primary-300 transition-all">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary-50 text-primary-600 border border-primary-100">
            <FileText className="size-5.5" />
          </span>
          <div>
            <p className="text-heading-5 font-extrabold text-secondary leading-tight">{metrics.total}</p>
            <p className="text-[11px] text-secondary/65 font-semibold mt-0.5">Total Applied</p>
          </div>
        </Card>

        <Card className="p-4.5 flex items-center gap-3.5 hover:border-blue-300 transition-all">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 border border-blue-100">
            <Clock className="size-5.5" />
          </span>
          <div>
            <p className="text-heading-5 font-extrabold text-secondary leading-tight">{metrics.active}</p>
            <p className="text-[11px] text-secondary/65 font-semibold mt-0.5">In Pipeline</p>
          </div>
        </Card>

        <Card className="p-4.5 flex items-center gap-3.5 hover:border-indigo-300 transition-all">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 border border-indigo-100">
            <Video className="size-5.5" />
          </span>
          <div>
            <p className="text-heading-5 font-extrabold text-secondary leading-tight">{metrics.interviews}</p>
            <p className="text-[11px] text-secondary/65 font-semibold mt-0.5">Interviews</p>
          </div>
        </Card>

        <Card className="p-4.5 flex items-center gap-3.5 hover:border-emerald-300 transition-all">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-100">
            <Award className="size-5.5" />
          </span>
          <div>
            <p className="text-heading-5 font-extrabold text-secondary leading-tight">{metrics.offers}</p>
            <p className="text-[11px] text-secondary/65 font-semibold mt-0.5">Offers Received</p>
          </div>
        </Card>

        <Card className="col-span-2 lg:col-span-1 p-4.5 flex items-center gap-3.5 hover:border-primary-300 transition-all bg-gradient-to-br from-primary-50/50 to-white">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-tr from-primary-600 to-violet-600 text-white shadow-xs">
            <Zap className="size-5.5" />
          </span>
          <div>
            <p className="text-heading-5 font-extrabold text-secondary leading-tight">{metrics.topCompensation}</p>
            <p className="text-[11px] text-secondary/65 font-semibold mt-0.5">Top Compensation</p>
          </div>
        </Card>
      </div>

      {/* ── 3. Filter & View Switcher Bar ── */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-stroke-4 bg-white p-3.5 shadow-sm">
        {/* Stage Filter Pills */}
        <div className="flex flex-wrap gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          {[
            { id: 'all', label: `All (${applications.length})` },
            { id: 'review', label: `Review (${applications.filter(a => a.stage === 'review').length})` },
            { id: 'assessment', label: `Assessment (${applications.filter(a => a.stage === 'assessment').length})` },
            { id: 'interview', label: `Interviewing (${applications.filter(a => a.stage === 'interview').length})` },
            { id: 'offer', label: `Offers (${applications.filter(a => a.stage === 'offer').length})` },
            { id: 'applied', label: `Applied (${applications.filter(a => a.stage === 'applied').length})` },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setFilterStage(tab.id)}
              className={cx(
                'rounded-full px-4 py-1.5 text-xs font-bold transition-all cursor-pointer',
                filterStage === tab.id
                  ? 'bg-primary-600 text-white shadow-xs'
                  : 'bg-slate-50 text-secondary/70 hover:bg-slate-100 hover:text-secondary'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Right Search & View Toggle */}
        <div className="flex items-center gap-2.5">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-3.5 text-secondary/40" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search applications..."
              className="w-48 sm:w-60 rounded-full border border-stroke-4 bg-slate-50 pl-9 pr-3 py-1.5 text-xs font-medium text-secondary focus:border-primary-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex rounded-full border border-stroke-3 bg-slate-50 p-1">
            <button
              onClick={() => setViewMode('list')}
              className={cx(
                'rounded-full p-1.5 transition-all cursor-pointer',
                viewMode === 'list' ? 'bg-white text-primary-600 shadow-2xs' : 'text-secondary/50 hover:text-secondary'
              )}
              title="List View"
            >
              <List className="size-4" />
            </button>
            <button
              onClick={() => setViewMode('kanban')}
              className={cx(
                'rounded-full p-1.5 transition-all cursor-pointer',
                viewMode === 'kanban' ? 'bg-white text-primary-600 shadow-2xs' : 'text-secondary/50 hover:text-secondary'
              )}
              title="Kanban Board View"
            >
              <LayoutGrid className="size-4" />
            </button>
          </div>
        </div>
      </div>

      {/* ── 4. Main View: List or Kanban ── */}
      {loading ? (
        <Card className="py-14 text-center text-tagline-2 text-secondary/60">Loading your applications...</Card>
      ) : filteredApps.length === 0 ? (
        <Card className="py-14 text-center space-y-3">
          <span className="flex size-14 items-center justify-center rounded-full bg-primary-50 text-primary-600 mx-auto">
            <Search className="size-6" />
          </span>
          <h4 className="font-bold text-secondary text-base">No matching applications</h4>
          <p className="text-tagline-2 text-secondary/60 max-w-sm mx-auto">
            You don&apos;t have any applications under this filter. Try selecting &quot;All&quot; or track a new application.
          </p>
          <button
            onClick={() => { setFilterStage('all'); setSearchQuery(''); }}
            className="rounded-full bg-primary-600 px-5 py-2 text-xs font-bold text-white shadow-xs hover:bg-primary-700 cursor-pointer"
          >
            Reset Filters
          </button>
        </Card>
      ) : viewMode === 'list' ? (
        /* ── LIST VIEW ── */
        <div className="space-y-3.5">
          {filteredApps.map(app => {
            const stageCfg = STAGES[app.stage];
            return (
              <Card
                key={app.id}
                className="p-5 hover:border-primary-300 hover:shadow-md transition-all group relative overflow-hidden bg-white"
              >
                {/* Left Colored Accent Bar */}
                <div className={cx('absolute left-0 top-0 bottom-0 w-1.5', stageCfg.iconBg)} />

                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  {/* Company + Title + Metadata */}
                  <div className="flex items-start gap-4">
                    <AppCompanyLogo type={app.logoType} name={app.company} />
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="font-extrabold text-secondary text-base leading-tight group-hover:text-primary-600 transition-colors">
                          {app.title}
                        </h4>
                        <span className="text-xs font-bold text-secondary/40">•</span>
                        <span className="font-bold text-secondary text-sm">{app.company}</span>
                        <span className={cx('rounded-full px-2.5 py-0.5 text-[11px] font-extrabold border', stageCfg.bgColor, stageCfg.borderColor, stageCfg.textColor)}>
                          {stageCfg.label}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 text-xs text-secondary/60">
                        <span className="flex items-center gap-1">
                          <MapPin className="size-3.5 text-secondary/50" /> {app.location}
                        </span>
                        {app.workMode && (
                          <>
                            <span>•</span>
                            <span className="flex items-center gap-1 font-semibold text-secondary/80">
                              <Globe className="size-3.5 text-primary-600" /> {app.workMode}
                            </span>
                          </>
                        )}
                        <span>•</span>
                        <span className="font-extrabold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                          {app.compensation}
                        </span>
                        <span>•</span>
                        <span className="text-[11px] text-secondary/50">
                          Applied: {app.appliedDate}
                        </span>
                      </div>

                      {/* Next Step Banner (if present) */}
                      {app.nextStep && (
                        <div className="mt-2.5 rounded-xl border border-primary-200/80 bg-gradient-to-r from-primary-50/70 to-violet-50/40 px-3.5 py-2 text-xs flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="flex size-6 items-center justify-center rounded-lg bg-primary-600 text-white shrink-0">
                              {app.nextStep.type === 'interview' ? <Video className="size-3.5" /> : <Clock className="size-3.5" />}
                            </span>
                            <span className="font-bold text-primary-950">Next Action:</span>
                            <span className="text-secondary/80">{app.nextStep.action}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-primary-700 bg-white/80 px-2 py-0.5 rounded-md border border-primary-200 text-[11px]">
                              {app.nextStep.dueDate}
                            </span>
                            {app.nextStep.meetingLink && (
                              <a
                                href={app.nextStep.meetingLink}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 rounded-full bg-primary-600 px-3 py-1 text-[11px] font-bold text-white hover:bg-primary-700 transition-colors shadow-2xs"
                              >
                                Join Meeting <ExternalLink className="size-3" />
                              </a>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right Actions & Stage Mover */}
                  <div className="flex flex-wrap items-center gap-2 self-end lg:self-center">
                    {/* Offer Letter Action Button */}
                    {app.stage === 'offer' && (
                      <button
                        onClick={() => setOfferShieldModal(app)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 shadow-sm cursor-pointer"
                      >
                        <Award className="size-4" />
                        <span>Review Offer</span>
                      </button>
                    )}

                    {/* Stage Dropdown Selector */}
                    <div className="relative">
                      <select
                        value={app.stage}
                        onChange={e => updateAppStage(app.id, e.target.value as AppStage)}
                        className="rounded-full border border-stroke-4 bg-slate-50 px-3 py-1.5 text-xs font-bold text-secondary focus:border-primary-500 focus:outline-none cursor-pointer"
                      >
                        <option value="applied">Stage: Applied</option>
                        <option value="review">Stage: Under Review</option>
                        <option value="assessment">Stage: Assessment</option>
                        <option value="interview">Stage: Interview</option>
                        <option value="offer">Stage: Offer Extended</option>
                        <option value="rejected">Stage: Archived</option>
                      </select>
                    </div>

                    <button
                      onClick={() => { setSelectedApp(app); setNotesDraft(app.notes); }}
                      className="inline-flex items-center gap-1.5 rounded-full border border-stroke-3 bg-white px-4 py-2 text-xs font-bold text-secondary hover:bg-primary-50 hover:text-primary-600 hover:border-primary-300 transition-all shadow-2xs cursor-pointer"
                    >
                      <Eye className="size-3.5 text-primary-600" />
                      <span>Details & Notes</span>
                    </button>

                    <button
                      onClick={() => handleDeleteApp(app.id)}
                      className="rounded-full p-2 text-secondary/40 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                      title="Delete Application"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        /* ── KANBAN BOARD VIEW ── */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 overflow-x-auto pb-4">
          {(['applied', 'review', 'assessment', 'interview'] as AppStage[]).map(stgKey => {
            const stg = STAGES[stgKey];
            const colApps = applications.filter(a => a.stage === stgKey);

            return (
              <div key={stgKey} className="rounded-3xl border border-stroke-4 bg-slate-50/70 p-4 space-y-3 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between pb-2 border-b border-stroke-4">
                    <div className="flex items-center gap-2">
                      <span className={cx('size-2.5 rounded-full', stg.iconBg)} />
                      <h4 className="font-extrabold text-secondary text-sm">{stg.label}</h4>
                    </div>
                    <span className="rounded-full bg-white px-2 py-0.5 text-xs font-bold text-secondary/70 border border-stroke-4">
                      {colApps.length}
                    </span>
                  </div>

                  <div className="mt-3 space-y-3">
                    {colApps.length === 0 ? (
                      <div className="py-8 text-center text-xs text-secondary/40 font-medium border border-dashed border-stroke-4 rounded-2xl">
                        No applications in this stage
                      </div>
                    ) : (
                      colApps.map(item => (
                        <div
                          key={item.id}
                          onClick={() => { setSelectedApp(item); setNotesDraft(item.notes); }}
                          className="rounded-2xl border border-stroke-4 bg-white p-3.5 shadow-xs hover:border-primary-400 hover:shadow-md transition-all cursor-pointer space-y-2 group"
                        >
                          <div className="flex items-start justify-between">
                            <div>
                              <p className="font-extrabold text-xs text-secondary group-hover:text-primary-600 transition-colors">{item.title}</p>
                              <p className="text-[11px] font-semibold text-secondary/60">{item.company}</p>
                            </div>
                            <span className="font-bold text-[10px] text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                              {item.compensation}
                            </span>
                          </div>

                          <div className="flex items-center justify-between pt-1 border-t border-stroke-4 text-[10px] text-secondary/50">
                            <span>{item.workMode}</span>
                            {item.atsScore !== undefined && <span className="font-semibold text-primary-700">ATS {item.atsScore}%</span>}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <button
                  onClick={() => setAddModalOpen(true)}
                  className="w-full rounded-2xl border border-dashed border-stroke-4 py-2 text-xs font-bold text-secondary/60 hover:text-primary-600 hover:border-primary-300 transition-colors cursor-pointer flex items-center justify-center gap-1.5 mt-2"
                >
                  <Plus className="size-3.5" /> Track Here
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* ── 5. Detailed Drawer / Modal (Timeline, Notes, Interviewer) ── */}
      {selectedApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="w-full max-w-2xl rounded-4xl bg-white p-6 sm:p-8 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto border border-stroke-3">
            {/* Header */}
            <div className="flex items-start justify-between border-b border-stroke-4 pb-4">
              <div className="flex items-center gap-3.5">
                <AppCompanyLogo type={selectedApp.logoType} name={selectedApp.company} />
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-heading-6 font-extrabold text-secondary">{selectedApp.title}</h3>
                    <span className={cx('rounded-full px-2.5 py-0.5 text-xs font-extrabold border', STAGES[selectedApp.stage].bgColor, STAGES[selectedApp.stage].borderColor, STAGES[selectedApp.stage].textColor)}>
                      {STAGES[selectedApp.stage].label}
                    </span>
                  </div>
                  <p className="text-xs text-secondary/70 font-semibold mt-0.5">
                    {selectedApp.company} • {selectedApp.location}{selectedApp.workMode ? ` (${selectedApp.workMode})` : ''} • Source: {selectedApp.source}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedApp(null)}
                className="rounded-full p-1.5 text-secondary/40 hover:text-secondary hover:bg-slate-100 cursor-pointer"
              >
                <X className="size-5" />
              </button>
            </div>

            {/* Quick Badges */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="rounded-2xl border border-stroke-4 bg-slate-50 p-3">
                <p className="text-secondary/60 text-[11px] font-medium">Stipend / CTC</p>
                <p className="font-extrabold text-emerald-700 text-sm mt-0.5">{selectedApp.compensation}</p>
              </div>
              <div className="rounded-2xl border border-stroke-4 bg-slate-50 p-3">
                <p className="text-secondary/60 text-[11px] font-medium">ATS Match Score</p>
                <p className="font-extrabold text-primary-700 text-sm mt-0.5">{selectedApp.atsScore === undefined ? '—' : `${selectedApp.atsScore}% Match`}</p>
              </div>
              <div className="rounded-2xl border border-stroke-4 bg-slate-50 p-3">
                <p className="text-secondary/60 text-[11px] font-medium">Applied Date</p>
                <p className="font-extrabold text-secondary text-sm mt-0.5">{selectedApp.appliedDate}</p>
              </div>
              <div className="rounded-2xl border border-stroke-4 bg-slate-50 p-3">
                <p className="text-secondary/60 text-[11px] font-medium">Resume Attached</p>
                <p className="font-extrabold text-secondary text-xs truncate mt-0.5" title={selectedApp.resumeUsed}>
                  {selectedApp.resumeUsed ?? '—'}
                </p>
              </div>
            </div>

            {/* Next Step / Action */}
            {selectedApp.nextStep && (
              <div className="rounded-2xl border border-primary-200 bg-primary-50/60 p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="flex size-7 items-center justify-center rounded-xl bg-primary-600 text-white">
                      <Clock className="size-4" />
                    </span>
                    <h5 className="font-extrabold text-primary-950 text-xs uppercase tracking-wider">Upcoming Milestone</h5>
                  </div>
                  <span className="font-bold text-xs text-primary-800 bg-white px-3 py-1 rounded-full border border-primary-200 shadow-2xs">
                    {selectedApp.nextStep.dueDate}
                  </span>
                </div>
                <p className="font-bold text-secondary text-sm">{selectedApp.nextStep.action}</p>
                {selectedApp.nextStep.meetingLink && (
                  <div className="pt-1">
                    <a
                      href={selectedApp.nextStep.meetingLink}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full bg-primary-600 px-5 py-2 text-xs font-bold text-white shadow-xs hover:bg-primary-700 transition-colors"
                    >
                      <Video className="size-4" /> Launch Meeting Link
                    </a>
                  </div>
                )}
              </div>
            )}

            {/* Timeline Progress */}
            <div className="space-y-3">
              <h5 className="font-extrabold text-secondary text-xs uppercase tracking-wider text-secondary/60">
                Application Journey & History
              </h5>
              <div className="space-y-2.5 relative pl-4 border-l-2 border-primary-200">
                {selectedApp.timeline.map((step, idx) => (
                  <div key={idx} className="relative space-y-0.5">
                    <span className="absolute -left-[23px] top-1 size-3 rounded-full bg-primary-600 ring-4 ring-white" />
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-secondary capitalize">{step.stage}</span>
                      <span className="text-[11px] text-secondary/50 font-medium">{step.date}</span>
                    </div>
                    <p className="text-tagline-3 text-secondary/70">{step.note}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Private Notes & Preparation Notepad */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h5 className="font-extrabold text-secondary text-xs uppercase tracking-wider text-secondary/60 flex items-center gap-1.5">
                  <MessageSquare className="size-3.5 text-primary-600" />
                  Interview & Preparation Notes
                </h5>
                <span className="text-[10px] text-secondary/50">Private to your account</span>
              </div>
              <textarea
                value={notesDraft}
                onChange={e => setNotesDraft(e.target.value)}
                placeholder="Write specific interview questions, topics to revise, interviewer names, or salary expectations..."
                rows={3}
                className="w-full rounded-2xl border border-stroke-4 bg-slate-50 p-3.5 text-xs font-medium text-secondary focus:border-primary-500 focus:bg-white focus:outline-none leading-relaxed"
              />
              <div className="flex justify-end">
                <button
                  onClick={handleSaveNotes}
                  className="rounded-full bg-primary-600 px-4 py-1.5 text-xs font-bold text-white shadow-2xs hover:bg-primary-700 cursor-pointer"
                >
                  Save Notes
                </button>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="border-t border-stroke-4 pt-4 flex flex-wrap items-center justify-between gap-3">
              <button
                onClick={() => handleDeleteApp(selectedApp.id)}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-600 hover:text-rose-700 cursor-pointer"
              >
                <Trash2 className="size-4" /> Remove Application
              </button>

              <div className="flex gap-2">
                <Btn variant="outline" size="sm" onClick={() => setSelectedApp(null)}>
                  Close
                </Btn>
                {selectedApp.stage === 'offer' && (
                  <Btn variant="primary" size="sm" onClick={() => { setSelectedApp(null); setOfferShieldModal(selectedApp); }}>
                    <Award className="mr-1 size-4" /> Review Offer Details
                  </Btn>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── 6. Offer Letter Review Modal (Offer Shield) ── */}
      {offerShieldModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="w-full max-w-lg rounded-4xl bg-white p-7 shadow-2xl space-y-4 border border-stroke-3">
            <div className="flex items-center justify-between border-b border-stroke-4 pb-3">
              <div className="flex items-center gap-3">
                <span className="flex size-11 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                  <Award className="size-6" />
                </span>
                <div>
                  <h4 className="font-extrabold text-secondary text-lg">Verified Offer Letter</h4>
                  <p className="text-xs text-emerald-700 font-bold">{offerShieldModal.company} • {offerShieldModal.title}</p>
                </div>
              </div>
              <button onClick={() => setOfferShieldModal(null)} className="rounded-full p-1.5 text-secondary/40 hover:text-secondary">
                <X className="size-5" />
              </button>
            </div>

            {offerShieldModal.offerDetails ? (
              <div className="space-y-3.5 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3.5">
                    <p className="text-emerald-900 font-medium">Monthly Stipend</p>
                    <p className="font-extrabold text-emerald-950 text-lg mt-0.5">{offerShieldModal.offerDetails.monthlyStipend}</p>
                  </div>
                  <div className="rounded-2xl border border-primary-200 bg-primary-50/70 p-3.5">
                    <p className="text-primary-900 font-medium">Expected PPO CTC</p>
                    <p className="font-extrabold text-primary-950 text-lg mt-0.5">{offerShieldModal.offerDetails.ppoCtc}</p>
                  </div>
                </div>

                <div className="rounded-2xl border border-stroke-4 bg-slate-50 p-4 space-y-2">
                  <p className="font-bold text-secondary text-xs uppercase tracking-wider">Offer Terms & Validity</p>
                  <div className="flex justify-between py-1 border-b border-stroke-4">
                    <span className="text-secondary/60">Joining Date:</span>
                    <span className="font-bold text-secondary">{offerShieldModal.offerDetails.joiningDate}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-stroke-4">
                    <span className="text-secondary/60">Acceptance Deadline:</span>
                    <span className="font-bold text-rose-600">{offerShieldModal.offerDetails.validTill}</span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <p className="font-bold text-secondary text-xs uppercase tracking-wider">Perks & Allowances</p>
                  <div className="flex flex-wrap gap-1.5">
                    {offerShieldModal.offerDetails.perks.map(p => (
                      <span key={p} className="rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 px-2.5 py-1 text-xs font-semibold">
                        ✓ {p}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-emerald-300 bg-emerald-50/80 p-3.5 text-[11px] text-emerald-900 flex items-center gap-2">
                  <ShieldCheck className="size-4 text-emerald-700 shrink-0" />
                  <span>Verified with University Placement Office. AICTE internship credit pre-approved.</span>
                </div>
              </div>
            ) : (
              <p className="text-xs text-secondary/60">Offer details are being processed by employer HR.</p>
            )}

            <div className="border-t border-stroke-4 pt-3 flex gap-2">
              <Btn variant="outline" className="flex-1" onClick={() => setOfferShieldModal(null)}>
                Close
              </Btn>
              <Btn variant="primary" className="flex-1" onClick={() => { alert('Congratulations! Offer acceptance acknowledged.'); setOfferShieldModal(null); }}>
                Accept Offer
              </Btn>
            </div>
          </div>
        </div>
      )}

      {/* ── 7. Track External Application Modal ── */}
      {addModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="w-full max-w-lg rounded-4xl bg-white p-7 shadow-2xl space-y-4 border border-stroke-3">
            <div className="flex items-center justify-between border-b border-stroke-4 pb-3.5">
              <div className="flex items-center gap-2.5">
                <span className="flex size-10 items-center justify-center rounded-2xl bg-primary-100 text-primary-700">
                  <Plus className="size-5" />
                </span>
                <div>
                  <h4 className="font-extrabold text-secondary text-base">Track Application</h4>
                  <p className="text-[11px] text-secondary/60">Track off-campus or external opportunities in one place</p>
                </div>
              </div>
              <button onClick={() => setAddModalOpen(false)} className="rounded-full p-1.5 text-secondary/40 hover:text-secondary">
                <X className="size-5" />
              </button>
            </div>

            <form onSubmit={handleCreateExternalApp} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-secondary block mb-1">Company Name *</label>
                  <input
                    name="company"
                    required
                    placeholder="e.g. Amazon, Uber, Atlassian"
                    className="w-full rounded-2xl border border-stroke-4 bg-slate-50 px-3.5 py-2.5 font-medium text-secondary focus:border-primary-500 focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="font-bold text-secondary block mb-1">Role Title *</label>
                  <input
                    name="title"
                    required
                    placeholder="e.g. SDE Intern, Product Analyst"
                    className="w-full rounded-2xl border border-stroke-4 bg-slate-50 px-3.5 py-2.5 font-medium text-secondary focus:border-primary-500 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-secondary block mb-1">Work Mode</label>
                  <select
                    name="workMode"
                    className="w-full rounded-2xl border border-stroke-4 bg-slate-50 px-3.5 py-2.5 font-medium text-secondary focus:border-primary-500 focus:bg-white focus:outline-none"
                  >
                    <option value="Remote">Remote</option>
                    <option value="Hybrid">Hybrid</option>
                    <option value="On-site">On-site</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-secondary block mb-1">Location</label>
                  <input
                    name="location"
                    defaultValue="Bengaluru"
                    className="w-full rounded-2xl border border-stroke-4 bg-slate-50 px-3.5 py-2.5 font-medium text-secondary focus:border-primary-500 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-secondary block mb-1">Monthly Stipend / CTC</label>
                  <input
                    name="stipend"
                    placeholder="e.g. ₹50,000 / mo"
                    defaultValue="₹45,000 / mo"
                    className="w-full rounded-2xl border border-stroke-4 bg-slate-50 px-3.5 py-2.5 font-medium text-secondary focus:border-primary-500 focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="font-bold text-secondary block mb-1">Source</label>
                  <select
                    name="source"
                    className="w-full rounded-2xl border border-stroke-4 bg-slate-50 px-3.5 py-2.5 font-medium text-secondary focus:border-primary-500 focus:bg-white focus:outline-none"
                  >
                    <option value="External">LinkedIn / External Portal</option>
                    <option value="Campus Drive">Campus Placement Drive</option>
                    <option value="Greenhouse">Company Career Site</option>
                    <option value="Syllabus Portal">Syllabus Portal</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-secondary block mb-1">Initial Notes (Optional)</label>
                <textarea
                  name="notes"
                  placeholder="Referral name, job ID, or deadline reminders..."
                  rows={2}
                  className="w-full rounded-2xl border border-stroke-4 bg-slate-50 px-3.5 py-2.5 font-medium text-secondary focus:border-primary-500 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="border-t border-stroke-4 pt-3 flex gap-2">
                <Btn variant="outline" className="flex-1" onClick={() => setAddModalOpen(false)}>
                  Cancel
                </Btn>
                <Btn variant="primary" className="flex-1" type="submit">
                  <Plus className="mr-1 size-4" /> Add to Tracker
                </Btn>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
