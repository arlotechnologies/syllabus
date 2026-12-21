'use client';

import {
  calculateCareerIdCompleteness,
  CAREER_STAGES,
  type CareerStage,
  COVER_TEMPLATES,
  createEmptyCareerId,
  EVIDENCE_META,
  loadCareerIdProfile,
  safeHttpUrl,
  saveCareerIdProfile,
  suggestHeadlines,
  type CareerIdProfile,
  type CoverTemplateId,
  type EducationRecord,
  type ExperienceRecord,
  type ProjectRecord,
  type SkillEvidenceLevel,
} from '@/lib/careerId';
import {
  applyParsedResumeToCareerId,
  type ParsedResumeFields,
} from '@/lib/resumeAutoFill';
import {
  ArrowLeft,
  Award,
  Briefcase,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Eye,
  FolderGit2,
  Globe,
  GraduationCap,
  IdCard,
  Lock,
  Plus,
  Save,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  User,
  Users,
} from 'lucide-react';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';

type SectionTab =
  | 'overview'
  | 'personal'
  | 'education'
  | 'skills'
  | 'experience'
  | 'projects'
  | 'credentials'
  | 'preferences'
  | 'privacy'
  | 'card';

export default function CareerIdBuilder({ embedded = false }: { embedded?: boolean }) {
  const [hydrated, setHydrated] = useState(false);
  const [profile, setProfile] = useState<CareerIdProfile>(createEmptyCareerId);
  const [tab, setTab] = useState<SectionTab>('overview');
  const [savedToast, setSavedToast] = useState<string | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [roleInput, setRoleInput] = useState('');
  const [usernameStatus, setUsernameStatus] = useState<{
    checking: boolean;
    available?: boolean;
    reason?: string;
    suggestions?: string[];
  }>({ checking: false });
  const [resumeBusy, setResumeBusy] = useState(false);
  const [resumeAtsScore, setResumeAtsScore] = useState<number | null>(null);
  const [resumeMsg, setResumeMsg] = useState<string | null>(null);

  const [skillName, setSkillName] = useState('');
  const [skillCat, setSkillCat] = useState('Technical');
  const [skillEvidence, setSkillEvidence] = useState<SkillEvidenceLevel>('self-reported');

  const [eduDraft, setEduDraft] = useState<Omit<EducationRecord, 'id'>>({
    institution: '',
    qualification: 'B.Tech',
    branch: '',
    graduationYear: '2027',
    gradingSystem: 'CGPA',
    grade: '',
    status: 'Studying',
  });

  const [expDraft, setExpDraft] = useState<Omit<ExperienceRecord, 'id'>>({
    organization: '',
    title: '',
    type: 'Internship',
    period: '',
    workMode: 'Remote',
    description: '',
  });

  const [projDraft, setProjDraft] = useState<Omit<ProjectRecord, 'id'>>({
    title: '',
    category: 'Personal',
    description: '',
    techStack: [],
    githubUrl: '',
    liveUrl: '',
  });
  const [projTechInput, setProjTechInput] = useState('');

  const [credName, setCredName] = useState('');
  const [credIssuer, setCredIssuer] = useState('');
  const [credDate, setCredDate] = useState('');
  const [credUrl, setCredUrl] = useState('');

  useEffect(() => {
    setProfile(loadCareerIdProfile());
    setHydrated(true);
  }, []);

  const flash = (msg: string) => {
    setSavedToast(msg);
    window.setTimeout(() => setSavedToast(null), 3200);
  };

  const syncToDirectory = async (candidate: CareerIdProfile, announce = false) => {
    setPublishing(true);
    try {
      const res = await fetch('/api/career-id/publish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(candidate),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        published?: boolean;
        profile?: { careerId: string; username: string };
        error?: string;
      };
      if (!res.ok) {
        flash(res.status === 401 ? 'Sign in to publish or manage your Career ID.' : data.error || 'Could not update the directory.');
        return false;
      }
      const synced = {
        ...candidate,
        careerId: data.profile?.careerId ?? candidate.careerId,
        username: data.profile?.username ?? candidate.username,
        publicPublished: data.published === true,
      };
      setProfile(synced);
      saveCareerIdProfile(synced);
      if (announce) {
        flash(
          data.published
            ? `Live on Student Network at /in/${candidate.username}`
            : 'Removed from public Student Directory.',
        );
      }
      return true;
    } catch {
      if (announce) { flash('Saved locally; network unavailable for directory sync.'); }
      return false;
    } finally {
      setPublishing(false);
    }
  };

  const handleResumeAutoFill = async (file: File | null) => {
    if (!file) { return; }
    setResumeBusy(true);
    setResumeMsg(null);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('careerProfile', 'fresher');
      const res = await fetch('/api/ats/analyze', { method: 'POST', body: fd });
      const data = (await res.json()) as {
        report?: { overallScore: number; classification: string };
        parsed?: ParsedResumeFields;
        error?: string;
      };
      if (!res.ok || !data.report) {
        setResumeMsg(data.error || 'Could not parse resume. Try a .txt export or /ats-checker paste mode.');
        return;
      }
      setResumeAtsScore(data.report.overallScore);
      if (data.parsed) {
        const { profile: updated, updatedFields } = applyParsedResumeToCareerId(data.parsed, file.name);
        setProfile(updated);
        saveCareerIdProfile(updated);
        setResumeMsg(
          `ATS Score: ${data.report.overallScore}/100 (${data.report.classification}) · Auto-filled: ${updatedFields.join(', ') || 'Resume linked'}`,
        );
      } else {
        setResumeMsg(`ATS Score: ${data.report.overallScore}/100 (${data.report.classification})`);
      }
    } catch {
      setResumeMsg('Network error analyzing resume.');
    } finally {
      setResumeBusy(false);
    }
  };

  const checkUsernameAvailability = async (candidate: string) => {
    setUsernameStatus({ checking: true });
    try {
      const res = await fetch(`/api/username/check?username=${encodeURIComponent(candidate)}`, { cache: 'no-store' });
      const data = (await res.json().catch(() => ({}))) as {
        available?: boolean;
        reason?: string;
        suggestions?: string[];
      };
      setUsernameStatus({
        checking: false,
        available: data.available,
        reason: data.reason,
        suggestions: data.suggestions ?? [],
      });
    } catch {
      setUsernameStatus({ checking: false, reason: 'Could not check username right now.' });
    }
  };

  const updateProfile = (patch: Partial<CareerIdProfile>, silent = false) => {
    setProfile((prev) => {
      const next: CareerIdProfile = {
        ...prev,
        ...patch,
        version: prev.version + 1,
        updatedAt: new Date().toISOString(),
      };
      saveCareerIdProfile(next);
      return next;
    });
    if (!silent) { flash('Career ID saved.'); }
  };

  const handleSaveAndSync = async () => {
    saveCareerIdProfile(profile);
    if (profile.publicPublished) {
      await syncToDirectory(profile, true);
    } else {
      flash(`Saved locally (v${profile.version}). Publish in Privacy to appear on /students.`);
    }
  };

  const handleTogglePublish = async (nextVal: boolean) => {
    if (nextVal && !profile.fullName.trim()) {
      flash('Add your Full Name in Personal & About before publishing.');
      setTab('personal');
      return;
    }
    const next: CareerIdProfile = {
      ...profile,
      publicPublished: nextVal,
      version: profile.version + 1,
      updatedAt: new Date().toISOString(),
    };
    await syncToDirectory(next, true);
  };

  const completeness = useMemo(() => calculateCareerIdCompleteness(profile), [profile]);
  const cover = COVER_TEMPLATES.find((c) => c.id === profile.coverTemplate) ?? COVER_TEMPLATES[0];
  const headlineIdeas = useMemo(() => suggestHeadlines(profile), [profile]);
  const initials =
    (profile.fullName || 'SY')
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase())
      .join('') || 'SY';

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(profile, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `syllabus-career-id-${profile.careerId}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const copyShareUrl = async () => {
    if (!profile.publicPublished) {flash('Publish your profile before sharing the link.'); return;}
    const url = new URL('/in/' + encodeURIComponent(profile.username), window.location.origin).href;
    try {
      await navigator.clipboard.writeText(url);
      flash('Public profile link copied.');
    } catch {
      window.prompt('Copy the public profile link', url);
    }
  };

  const addRole = () => {
    const val = roleInput.trim();
    if (!val || profile.targetRoles.includes(val)) { return; }
    updateProfile({ targetRoles: [...profile.targetRoles, val] }, true);
    setRoleInput('');
  };

  const addSkill = () => {
    const name = skillName.trim();
    if (!name || profile.skills.some((s) => s.name.toLowerCase() === name.toLowerCase())) { return; }
    updateProfile({
      skills: [...profile.skills, { id: `sk-${Date.now()}`, name, category: skillCat, evidence: skillEvidence }],
    });
    setSkillName('');
  };

  const addEducation = () => {
    if (!eduDraft.institution.trim() || !eduDraft.qualification.trim()) { return; }
    updateProfile({ education: [...profile.education, { id: `edu-${Date.now()}`, ...eduDraft }] });
    setEduDraft({
      institution: '',
      qualification: 'B.Tech',
      branch: '',
      graduationYear: '2027',
      gradingSystem: 'CGPA',
      grade: '',
      status: 'Studying',
    });
  };

  const addExperience = () => {
    if (!expDraft.organization.trim() || !expDraft.title.trim()) { return; }
    updateProfile({ experiences: [...profile.experiences, { id: `exp-${Date.now()}`, ...expDraft }] });
    setExpDraft({ organization: '', title: '', type: 'Internship', period: '', workMode: 'Remote', description: '' });
  };

  const addProject = () => {
    if (!projDraft.title.trim()) { return; }
    const techStack = projTechInput.split(',').map((s) => s.trim()).filter(Boolean);
    updateProfile({ projects: [...profile.projects, { id: `proj-${Date.now()}`, ...projDraft, techStack }] });
    setProjDraft({ title: '', category: 'Personal', description: '', techStack: [], githubUrl: '', liveUrl: '' });
    setProjTechInput('');
  };

  const addCredential = () => {
    if (!credName.trim() || !credIssuer.trim()) { return; }
    updateProfile({
      credentials: [
        ...profile.credentials,
        {
          id: `cred-${Date.now()}`,
          name: credName.trim(),
          issuer: credIssuer.trim(),
          issueDate: credDate,
          credentialCode: '',
          verifyUrl: credUrl.trim(),
          status: 'self-reported',
        },
      ],
    });
    setCredName('');
    setCredIssuer('');
    setCredDate('');
    setCredUrl('');
  };

  const actionControls = (
    <div className="flex flex-wrap items-center gap-2">
      {savedToast && (
        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
          <CheckCircle2 className="h-3.5 w-3.5" /> {savedToast}
        </span>
      )}
      <Link
        href="/students"
        className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-[#1D4ED8] transition hover:bg-blue-100"
      >
        <Users className="h-3.5 w-3.5" /> Student Directory
      </Link>
      {profile.publicPublished && profile.username && (
        <Link
          href={`/in/${profile.username}#career-card-label`}
          className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100"
        >
          <Globe className="h-3.5 w-3.5" /> Public profile and QR card
        </Link>
      )}
      <button
        type="button"
        onClick={() => setPreviewOpen(true)}
        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
      >
        <Eye className="h-3.5 w-3.5" /> Preview
      </button>
      <button
        type="button"
        onClick={exportJson}
        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
      >
        <Download className="h-3.5 w-3.5" /> JSON
      </button>
      <button
        type="button"
        disabled={publishing}
        onClick={() => void handleSaveAndSync()}
        className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#4F46E5] px-4 py-1.5 text-xs font-bold text-white shadow-sm transition hover:opacity-95 disabled:opacity-60"
      >
        <Save className="h-3.5 w-3.5" /> {publishing ? 'Syncing...' : profile.publicPublished ? 'Save & Sync Live' : 'Save Profile'}
      </button>
    </div>
  );

  return (
    <div className={embedded ? 'space-y-6 text-[#0F172A]' : 'min-h-screen bg-[#F8FAFC] text-[#0F172A]'}>
      {!embedded ? (
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <div className="flex items-center gap-3">
              <Link
                href="/dashboard/student"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                <ArrowLeft className="h-4 w-4" />
                Dashboard
              </Link>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">Syllabus Career ID</p>
                <p className="text-xs text-slate-500">Create a profile and choose what to share.</p>
              </div>
            </div>
            {actionControls}
          </div>
        </header>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">Syllabus Career ID</p>
            <h1 className="text-2xl font-bold text-[#0F172A]">Your profile and Career ID card</h1>
            <p className="text-sm text-slate-500">Build your profile, then publish it to share your Career ID card.</p>
          </div>
          {actionControls}
        </div>
      )}

      <main className={embedded ? 'space-y-6' : 'mx-auto max-w-7xl px-4 py-6 sm:px-6'}>
        {/* Brand Identity Banner */}
        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className={`relative h-36 bg-gradient-to-r ${cover.className} p-4 sm:h-44`}>
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_85%_20%,rgba(255,255,255,0.22),transparent_48%)]"
            />
            <div className="relative flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 font-mono text-xs font-bold text-white backdrop-blur">
                <ShieldCheck className="h-3.5 w-3.5" />
                {hydrated ? profile.careerId : 'SYL-XXXX-XXXX'}
              </span>
              <select
                value={profile.coverTemplate}
                onChange={(e) => updateProfile({ coverTemplate: e.target.value as CoverTemplateId }, true)}
                className="rounded-lg border border-white/25 bg-white/15 px-3 py-1 text-xs font-semibold text-white backdrop-blur focus:outline-none"
              >
                {COVER_TEMPLATES.map((t) => (
                  <option key={t.id} value={t.id} className="text-slate-900">{t.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="px-6 pb-6">
            <div className="-mt-12 flex flex-wrap items-end justify-between gap-4">
              <div className="flex items-end gap-4">
                <div className="flex h-24 w-24 items-center justify-center rounded-2xl border-4 border-white bg-gradient-to-br from-[#2563EB] to-[#4F46E5] text-2xl font-bold text-white shadow-md">
                  {initials}
                </div>
                <div className="pb-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-2xl font-bold text-[#0F172A]">
                      {hydrated && profile.fullName ? profile.fullName : 'Your Name'}
                    </h2>
                    <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-[#1D4ED8] border border-blue-100">
                      {profile.availability}
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                        profile.publicPublished
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                          : 'border-slate-200 bg-slate-100 text-slate-600'
                      }`}
                    >
                      {profile.publicPublished ? 'Live on /students' : 'Private'}
                    </span>
                  </div>
                  <p className="mt-0.5 text-sm text-slate-600">
                    {profile.headline || 'Add a concise headline so peers and recruiters instantly know your focus.'}
                  </p>
                  <p className="mt-0.5 font-mono text-xs text-slate-500">
                    @{hydrated ? profile.username || 'student-profile' : 'student-profile'}
                    {profile.education[0]?.institution ? ` · ${profile.education[0].institution}` : ''}
                    {profile.city ? ` · ${profile.city}` : ''}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={publishing}
                  onClick={() => void handleTogglePublish(!profile.publicPublished)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
                    profile.publicPublished
                      ? 'border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                      : 'bg-gradient-to-r from-[#2563EB] to-[#4F46E5] text-white shadow-sm hover:opacity-95'
                  }`}
                >
                  <Globe className="h-4 w-4" />
                  {profile.publicPublished ? 'Published · Make Private' : 'Publish to Student Network'}
                </button>
                <button
                  type="button"
                  onClick={() => setTab('card')}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-4 py-2 text-xs font-bold text-[#1D4ED8] hover:bg-blue-100"
                >
                  <IdCard className="h-4 w-4" /> ID Card
                </button>
              </div>
            </div>

            {/* KPIs */}
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-3.5">
                <p className="text-xs text-slate-600">Profile Completeness</p>
                <p className="mt-1 text-2xl font-bold text-[#2563EB]">{hydrated ? completeness.percent : 0}%</p>
                <p className="text-[11px] text-slate-500">{completeness.status}</p>
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-3.5">
                <p className="text-xs text-slate-600">Skills Tracked</p>
                <p className="mt-1 text-2xl font-bold text-[#0F172A]">{hydrated ? profile.skills.length : 0}</p>
                <p className="text-[11px] text-slate-500">Evidence-labeled</p>
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-3.5">
                <p className="text-xs text-slate-600">Projects</p>
                <p className="mt-1 text-2xl font-bold text-[#0F172A]">{hydrated ? profile.projects.length : 0}</p>
                <p className="text-[11px] text-slate-500">Portfolio items</p>
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-3.5">
                <p className="text-xs text-slate-600">Credentials</p>
                <p className="mt-1 text-2xl font-bold text-[#0F172A]">{hydrated ? profile.credentials.length : 0}</p>
                <p className="text-[11px] text-slate-500">Wallet entries</p>
              </div>
            </div>
          </div>
        </section>

        {/* Section Tabs */}
        <nav className="mt-6 flex flex-wrap gap-2 border-b border-slate-200 pb-3">
          {[
            { id: 'overview', label: 'Overview', icon: Sparkles },
            { id: 'personal', label: 'Personal & About', icon: User },
            { id: 'education', label: 'Education', icon: GraduationCap },
            { id: 'skills', label: 'Skills Passport', icon: ShieldCheck },
            { id: 'experience', label: 'Experience', icon: Briefcase },
            { id: 'projects', label: 'Projects', icon: FolderGit2 },
            { id: 'credentials', label: 'Credentials', icon: Award },
            { id: 'preferences', label: 'Preferences', icon: Globe },
            { id: 'privacy', label: 'Privacy & Publish', icon: Lock },
            { id: 'card', label: 'ID Card', icon: IdCard },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id as SectionTab)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition sm:text-sm ${
                  active
                    ? 'bg-gradient-to-r from-[#2563EB] to-[#4F46E5] text-white shadow-sm'
                    : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Tab Content */}
        <div className="mt-6">
          {tab === 'overview' && (
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-8">
                {/* Resume Upload -> Auto-Fill + ATS Score */}
                <div className="rounded-2xl border border-dashed border-blue-300 bg-gradient-to-r from-[#EFF6FF] via-white to-[#EEF2FF] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="space-y-0.5">
                      <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
                        <Upload className="h-3.5 w-3.5" /> Auto-Fill from Resume + ATS Score
                      </p>
                      <p className="text-xs text-slate-600">
                        Upload your resume (`.pdf`, `.docx`, `.txt`) to automatically fill profile fields and compute your ATS score.
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {resumeAtsScore !== null && (
                        <span className="rounded-full bg-[#2563EB] px-3 py-1 text-xs font-bold text-white">
                          ATS: {resumeAtsScore}/100
                        </span>
                      )}
                      <label className="cursor-pointer rounded-xl bg-gradient-to-r from-[#2563EB] to-[#4F46E5] px-4 py-2 text-xs font-bold text-white transition hover:opacity-95">
                        {resumeBusy ? 'Analyzing...' : 'Upload Resume'}
                        <input
                          type="file"
                          accept=".pdf,.doc,.docx,.txt,.md"
                          className="hidden"
                          onChange={(e) => void handleResumeAutoFill(e.target.files?.[0] ?? null)}
                        />
                      </label>
                    </div>
                  </div>
                  {resumeMsg && (
                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-[#1D4ED8]">
                      <span>{resumeMsg}</span>
                      <Link href="/ats-checker" className="font-bold underline">View Full Enhancements →</Link>
                    </div>
                  )}
                </div>

                <div className="rounded-xl border border-blue-200 bg-[#EFF6FF]/70 p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">Quick Profile Setup Steps</p>
                  <div className="mt-3 grid gap-2 sm:grid-cols-5">
                    {[
                      { label: '1. Identity', done: Boolean(profile.fullName.trim() && profile.username.length >= 3), target: 'personal' as SectionTab },
                      { label: '2. Education', done: profile.education.length > 0, target: 'education' as SectionTab },
                      { label: '3. Skills', done: profile.skills.length >= 3, target: 'skills' as SectionTab },
                      { label: '4. Projects', done: profile.projects.length > 0 || profile.experiences.length > 0, target: 'projects' as SectionTab },
                      { label: '5. Publish', done: profile.publicPublished, target: 'privacy' as SectionTab },
                    ].map((step) => (
                      <button
                        key={step.label}
                        type="button"
                        onClick={() => setTab(step.target)}
                        className={`rounded-lg border px-2.5 py-2 text-left text-[11px] font-bold transition ${
                          step.done
                            ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                            : 'border-blue-200 bg-white text-[#1D4ED8] hover:bg-blue-50'
                        }`}
                      >
                        {step.done ? '✓ ' : ''}{step.label}
                      </button>
                    ))}
                  </div>
                </div>
                <h3 className="text-lg font-bold text-[#0F172A]">Completeness Breakdown</h3>
                <p className="text-xs text-slate-500">
                  Completeness tracks provided profile information only — it is separate from independent verification, assessed skill competency, or hiring readiness.
                </p>
                <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#4F46E5] transition-all" style={{ width: `${completeness.percent}%` }} />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  {completeness.sections.map((s) => (
                    <div key={s.id} className={`rounded-xl border p-3 text-xs ${s.done ? 'border-emerald-200 bg-emerald-50/50' : 'border-slate-200 bg-slate-50/60'}`}>
                      <div className="flex items-center justify-between font-bold">
                        <span>{s.label}</span>
                        <span className={s.done ? 'text-emerald-700' : 'text-slate-500'}>{s.done ? 'Done' : `${s.weight}%`}</span>
                      </div>
                      {!s.done && <p className="mt-1 text-slate-600">{s.tip}</p>}
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-4 lg:col-span-4">
                <div className="rounded-2xl border border-blue-200 bg-gradient-to-br from-[#EFF6FF] to-[#EEF2FF] p-5">
                  <h3 className="font-bold text-[#1D4ED8]">Connected Syllabus Ecosystem</h3>
                  <div className="mt-3 space-y-2 text-xs font-semibold">
                    {[
                      { href: '/students', label: 'LinkedIn-Style Student Network →' },
                      { href: '/ai-resume-builder', label: 'Resume Builder →' },
                      { href: '/ats-checker', label: 'ATS Studio →' },
                      { href: '/skill-gap-analyzer', label: 'Skill Intelligence →' },
                      { href: '/internships', label: 'Internships & Quick Apply →' },
                      { href: '/mock-tests', label: 'Test Arena →' },
                      { href: '/daily-challenge', label: 'Code Arena (365-Day) →' },
                      { href: '/hiring-simulator', label: 'Hiring Simulator →' },
                    ].map((l) => (
                      <Link key={l.href} href={l.href} className="block rounded-lg bg-white px-3 py-2 text-[#1D4ED8] shadow-sm ring-1 ring-blue-100 hover:bg-blue-50">
                        {l.label}
                      </Link>
                    ))}
                  </div>
                </div>
                <p className="text-[11px] text-slate-500">
                  Syncs locally and (when published) into the Syllabus Student Directory API (`/api/career-id/publish` → Neon PostgreSQL when `DATABASE_URL` is configured).
                </p>
              </div>
            </div>
          )}

          {tab === 'personal' && (
            <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="text-sm font-medium">
                  Full Name
                  <input value={profile.fullName} onChange={(e) => updateProfile({ fullName: e.target.value }, true)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none" placeholder="Your full name" />
                </label>
                <label className="text-sm font-medium">
                  Unique Syllabus Username
                  <div className="mt-1 flex gap-2">
                    <input
                      value={profile.username}
                      onChange={(e) => {
                        const cleaned = e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '');
                        updateProfile({ username: cleaned }, true);
                        setUsernameStatus({ checking: false });
                      }}
                      className="flex-1 rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm focus:border-[#2563EB] focus:outline-none"
                      placeholder="your-handle"
                    />
                    <button
                      type="button"
                      onClick={() => void checkUsernameAvailability(profile.username)}
                      className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-bold text-[#1D4ED8] hover:bg-blue-100"
                    >
                      {usernameStatus.checking ? 'Checking...' : 'Check'}
                    </button>
                  </div>
                  {usernameStatus.available === true && (
                    <span className="mt-1 block text-xs font-semibold text-emerald-700">✓ Available as /in/{profile.username}</span>
                  )}
                  {usernameStatus.available === false && (
                    <div className="mt-1 space-y-1 text-xs text-rose-700">
                      <p>{usernameStatus.reason}</p>
                      {usernameStatus.suggestions && usernameStatus.suggestions.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          <span className="text-slate-500">Try:</span>
                          {usernameStatus.suggestions.map((sug) => (
                            <button
                              key={sug}
                              type="button"
                              onClick={() => {
                                updateProfile({ username: sug });
                                setUsernameStatus({ checking: false, available: true });
                              }}
                              className="rounded-full bg-blue-50 px-2 py-0.5 font-mono text-[11px] font-bold text-[#1D4ED8] hover:bg-blue-100"
                            >
                              @{sug}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </label>
                <label className="text-sm font-medium">
                  Primary Email (private by default)
                  <input type="email" value={profile.email} onChange={(e) => updateProfile({ email: e.target.value }, true)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none" placeholder="you@college.edu" />
                </label>
                <label className="text-sm font-medium">
                  Mobile Number (private by default)
                  <input value={profile.phone} onChange={(e) => updateProfile({ phone: e.target.value }, true)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none" placeholder="+91 ..." />
                </label>
                <label className="text-sm font-medium">
                  City
                  <input value={profile.city} onChange={(e) => updateProfile({ city: e.target.value }, true)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none" placeholder="Hyderabad" />
                </label>
                <label className="text-sm font-medium">
                  Country
                  <input value={profile.country} onChange={(e) => updateProfile({ country: e.target.value }, true)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none" />
                </label>
                <label className="text-sm font-medium sm:col-span-2">
                  Professional Headline
                  <input value={profile.headline} onChange={(e) => updateProfile({ headline: e.target.value }, true)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none" placeholder="B.Tech CSE | Aspiring Backend Engineer" />
                </label>
                <label className="text-xs font-semibold text-slate-700">
                  Career stage
                  <select value={profile.careerStage ?? ''} onChange={e => updateProfile({careerStage: (e.target.value || undefined) as CareerStage | undefined}, true)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
                    <option value="">Choose a career stage</option>{CAREER_STAGES.map(stage => <option key={stage}>{stage}</option>)}
                  </select>
                </label>
                <div className="flex flex-wrap items-center gap-2 sm:col-span-2">
                  <span className="text-xs font-semibold text-slate-500">Grounded headline ideas:</span>
                  {headlineIdeas.map((h) => (
                    <button key={h} type="button" onClick={() => updateProfile({ headline: h })} className="rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-medium text-[#1D4ED8] hover:bg-blue-100">
                      {h}
                    </button>
                  ))}
                </div>
                <label className="text-sm font-medium sm:col-span-2">
                  Professional Summary (About)
                  <textarea rows={4} value={profile.summary} onChange={(e) => updateProfile({ summary: e.target.value }, true)} className="mt-1 w-full rounded-lg border border-slate-300 p-3 text-sm focus:border-[#2563EB] focus:outline-none" placeholder="Describe your academic focus, key projects, and target opportunities..." />
                </label>
                <label className="text-sm font-medium">
                  LinkedIn URL
                  <input value={profile.linkedinUrl} onChange={(e) => updateProfile({ linkedinUrl: e.target.value }, true)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none" placeholder="https://linkedin.com/in/..." />
                </label>
                <label className="text-sm font-medium">
                  GitHub URL
                  <input value={profile.githubUrl} onChange={(e) => updateProfile({ githubUrl: e.target.value }, true)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none" placeholder="https://github.com/..." />
                </label>
                <label className="text-sm font-medium sm:col-span-2">
                  Portfolio Website URL
                  <input value={profile.portfolioUrl} onChange={(e) => updateProfile({ portfolioUrl: e.target.value }, true)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none" placeholder="https://yourportfolio.dev" />
                </label>
                <label className="text-sm font-medium sm:col-span-2">
                  Resume Status / Label
                  <div className="mt-1 flex flex-wrap items-center gap-3">
                    <input value={profile.resumeName} onChange={(e) => updateProfile({ resumeName: e.target.value, hasResume: Boolean(e.target.value.trim()) }, true)} className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm" placeholder="e.g. Resume_2027.pdf" />
                    <Link href="/ai-resume-builder" className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-bold text-[#1D4ED8]">Open Resume Builder</Link>
                  </div>
                </label>
              </div>
            </div>
          )}

          {tab === 'education' && (
            <div className="space-y-5">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-lg font-bold text-[#0F172A]">Add Education Record</h3>
                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  <input placeholder="Institution / College" value={eduDraft.institution} onChange={(e) => setEduDraft({ ...eduDraft, institution: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm sm:col-span-2" />
                  <input placeholder="Qualification (B.Tech)" value={eduDraft.qualification} onChange={(e) => setEduDraft({ ...eduDraft, qualification: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                  <input placeholder="Branch / Specialization" value={eduDraft.branch} onChange={(e) => setEduDraft({ ...eduDraft, branch: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                  <input placeholder="Graduation Year" value={eduDraft.graduationYear} onChange={(e) => setEduDraft({ ...eduDraft, graduationYear: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                  <div className="flex gap-2">
                    <select value={eduDraft.gradingSystem} onChange={(e) => setEduDraft({ ...eduDraft, gradingSystem: e.target.value as EducationRecord['gradingSystem'] })} className="rounded-lg border border-slate-300 bg-white px-2 py-2 text-sm">
                      <option>CGPA</option>
                      <option>GPA</option>
                      <option>Percentage</option>
                    </select>
                    <input placeholder="Grade" value={eduDraft.grade} onChange={(e) => setEduDraft({ ...eduDraft, grade: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                  </div>
                </div>
                <button type="button" onClick={addEducation} className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-bold text-white hover:bg-[#1D4ED8]">
                  <Plus className="h-4 w-4" /> Add Education
                </button>
              </div>
              <div className="space-y-3">
                {profile.education.map((edu) => (
                  <div key={edu.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4">
                    <div>
                      <p className="font-bold text-[#0F172A]">{edu.institution}</p>
                      <p className="text-xs text-slate-600">{edu.qualification} {edu.branch ? `· ${edu.branch}` : ''} · Class of {edu.graduationYear}{edu.grade ? ` · ${edu.gradingSystem}: ${edu.grade}` : ''}</p>
                    </div>
                    <button type="button" onClick={() => updateProfile({ education: profile.education.filter((x) => x.id !== edu.id) })} className="text-slate-400 hover:text-rose-600">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'skills' && (
            <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div>
                <h3 className="text-lg font-bold text-[#0F172A]">Skills Passport</h3>
                <p className="text-xs text-slate-500">Each skill tracks its honest evidence level — self-reported skills are never presented as verified proficiency scores.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <input value={skillName} onChange={(e) => setSkillName(e.target.value)} placeholder="Skill (e.g. PostgreSQL, Verilog)" className="min-w-[180px] flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                <select value={skillCat} onChange={(e) => setSkillCat(e.target.value)} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
                  <option>Technical</option><option>Programming</option><option>AI &amp; ML</option><option>Semiconductor</option><option>Embedded</option><option>Cloud</option><option>Professional</option>
                </select>
                <select value={skillEvidence} onChange={(e) => setSkillEvidence(e.target.value as SkillEvidenceLevel)} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
                  {(Object.keys(EVIDENCE_META) as SkillEvidenceLevel[]).map((k) => (
                    <option key={k} value={k}>{EVIDENCE_META[k].label}</option>
                  ))}
                </select>
                <button type="button" onClick={addSkill} className="inline-flex items-center gap-1 rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-bold text-white hover:bg-[#1D4ED8]">
                  <Plus className="h-4 w-4" /> Add
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {profile.skills.map((s) => (
                  <div key={s.id} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs">
                    <span className="font-bold text-[#0F172A]">{s.name}</span>
                    <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${EVIDENCE_META[s.evidence].cls}`}>
                      {EVIDENCE_META[s.evidence].label}
                    </span>
                    <button type="button" onClick={() => updateProfile({ skills: profile.skills.filter((x) => x.id !== s.id) })} className="text-slate-400 hover:text-rose-600">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'experience' && (
            <div className="space-y-5">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-lg font-bold text-[#0F172A]">Experience Studio</h3>
                <p className="text-xs text-slate-500">Optional for freshers — internships, volunteering, research, and student club roles all count.</p>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <input placeholder="Organization" value={expDraft.organization} onChange={(e) => setExpDraft({ ...expDraft, organization: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                  <input placeholder="Role / Title" value={expDraft.title} onChange={(e) => setExpDraft({ ...expDraft, title: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                  <select value={expDraft.type} onChange={(e) => setExpDraft({ ...expDraft, type: e.target.value as ExperienceRecord['type'] })} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
                    <option>Internship</option><option>Full-time</option><option>Part-time</option><option>Freelance</option><option>Research</option><option>Volunteering</option><option>Club Leadership</option>
                  </select>
                  <input placeholder="Period (e.g. May 2026 – Jul 2026)" value={expDraft.period} onChange={(e) => setExpDraft({ ...expDraft, period: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                  <textarea rows={3} placeholder="Key contributions & outcomes..." value={expDraft.description} onChange={(e) => setExpDraft({ ...expDraft, description: e.target.value })} className="rounded-lg border border-slate-300 p-3 text-sm sm:col-span-2" />
                </div>
                <button type="button" onClick={addExperience} className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-bold text-white hover:bg-[#1D4ED8]">
                  <Plus className="h-4 w-4" /> Add Experience
                </button>
              </div>
              {profile.experiences.map((exp) => (
                <div key={exp.id} className="flex items-start justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4">
                  <div>
                    <p className="font-bold text-[#0F172A]">{exp.title} · {exp.organization}</p>
                    <p className="text-xs font-medium text-[#2563EB]">{exp.type} · {exp.period}</p>
                    {exp.description && <p className="mt-1 text-xs text-slate-600">{exp.description}</p>}
                  </div>
                  <button type="button" onClick={() => updateProfile({ experiences: profile.experiences.filter((x) => x.id !== exp.id) })} className="text-slate-400 hover:text-rose-600">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {tab === 'projects' && (
            <div className="space-y-5">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-lg font-bold text-[#0F172A]">Project Portfolio</h3>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <input placeholder="Project Title" value={projDraft.title} onChange={(e) => setProjDraft({ ...projDraft, title: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                  <input placeholder="Tech stack (comma separated)" value={projTechInput} onChange={(e) => setProjTechInput(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                  <input placeholder="GitHub URL" value={projDraft.githubUrl} onChange={(e) => setProjDraft({ ...projDraft, githubUrl: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                  <input placeholder="Live Demo URL" value={projDraft.liveUrl} onChange={(e) => setProjDraft({ ...projDraft, liveUrl: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                  <textarea rows={3} placeholder="Problem solved and your contribution..." value={projDraft.description} onChange={(e) => setProjDraft({ ...projDraft, description: e.target.value })} className="rounded-lg border border-slate-300 p-3 text-sm sm:col-span-2" />
                </div>
                <button type="button" onClick={addProject} className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-bold text-white hover:bg-[#1D4ED8]">
                  <Plus className="h-4 w-4" /> Add Project
                </button>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                {profile.projects.map((p) => (
                  <div key={p.id} className="rounded-2xl border border-slate-200 bg-white p-5">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-bold text-[#0F172A]">{p.title}</h4>
                      <button type="button" onClick={() => updateProfile({ projects: profile.projects.filter((x) => x.id !== p.id) })} className="text-slate-400 hover:text-rose-600"><Trash2 className="h-4 w-4" /></button>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">{p.description}</p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {p.techStack.map((t) => <span key={t} className="rounded bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-[#1D4ED8]">{t}</span>)}
                    </div>
                    <div className="mt-3 flex gap-3 text-xs font-semibold text-[#2563EB]">
                      {safeHttpUrl(p.githubUrl) && <a href={safeHttpUrl(p.githubUrl)!} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:underline">GitHub <ExternalLink className="h-3 w-3" /></a>}
                      {safeHttpUrl(p.liveUrl) && <a href={safeHttpUrl(p.liveUrl)!} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:underline">Demo <ExternalLink className="h-3 w-3" /></a>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'credentials' && (
            <div className="space-y-5">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-lg font-bold text-[#0F172A]">Certificate &amp; Credential Wallet</h3>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <input placeholder="Credential / Certificate Name" value={credName} onChange={(e) => setCredName(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                  <input placeholder="Issuing Organization" value={credIssuer} onChange={(e) => setCredIssuer(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                  <input placeholder="Issue Date (e.g. Nov 2026)" value={credDate} onChange={(e) => setCredDate(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                  <input placeholder="Verification URL (optional)" value={credUrl} onChange={(e) => setCredUrl(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                </div>
                <button type="button" onClick={addCredential} className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-bold text-white hover:bg-[#1D4ED8]">
                  <Plus className="h-4 w-4" /> Add Credential
                </button>
              </div>
              {profile.credentials.map((c) => (
                <div key={c.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white p-4">
                  <div>
                    <p className="font-bold text-[#0F172A]">{c.name}</p>
                    <p className="text-xs text-slate-600">{c.issuer} {c.issueDate ? `· ${c.issueDate}` : ''}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold capitalize text-slate-600">{c.status}</span>
                    <button type="button" onClick={() => updateProfile({ credentials: profile.credentials.filter((x) => x.id !== c.id) })} className="text-slate-400 hover:text-rose-600"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'preferences' && (
            <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-bold text-[#0F172A]">Career Preferences</h3>
              <div className="flex flex-wrap gap-2">
                <input value={roleInput} onChange={(e) => setRoleInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { addRole(); } }} placeholder="Add target role (e.g. Backend Intern)" className="min-w-[200px] flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                <button type="button" onClick={addRole} className="rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-bold text-white hover:bg-[#1D4ED8]">Add Role</button>
              </div>
              <div className="flex flex-wrap gap-2">
                {profile.targetRoles.map((r) => (
                  <span key={r} className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-[#1D4ED8]">
                    {r}
                    <button type="button" onClick={() => updateProfile({ targetRoles: profile.targetRoles.filter((x) => x !== r) })}>×</button>
                  </span>
                ))}
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="text-sm font-medium">
                  Availability Badge
                  <select value={profile.availability} onChange={(e) => updateProfile({ availability: e.target.value as CareerIdProfile['availability'] })} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
                    <option>Open to opportunities</option><option>Actively looking</option><option>Seeking internships</option><option>Open to freelance</option><option>Not looking</option>
                  </select>
                </label>
                <label className="text-sm font-medium">
                  Preferred Work Mode
                  <select value={profile.preferredWorkMode} onChange={(e) => updateProfile({ preferredWorkMode: e.target.value as CareerIdProfile['preferredWorkMode'] })} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
                    <option>Any</option><option>Remote</option><option>Hybrid</option><option>On-site</option>
                  </select>
                </label>
              </div>
            </div>
          )}

          {tab === 'privacy' && (
            <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold text-[#0F172A]">Privacy &amp; LinkedIn-Style Student Network</h3>
                  <p className="text-xs text-slate-500">Opt-in only. Off by default. Only fields checked below are exposed on `/students` and `/in/{profile.username}`.</p>
                </div>
                {profile.publicPublished && (
                  <Link
                    href={`/in/${profile.username}`}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-blue-50 px-3 py-1.5 text-xs font-bold text-[#1D4ED8] hover:bg-blue-100"
                  >
                    Open /in/{profile.username} <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                )}
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="flex cursor-pointer items-center justify-between rounded-xl border border-blue-200 bg-blue-50/40 p-4 text-sm">
                  <span><strong>Publish to Student Directory</strong><br /><span className="text-xs text-slate-500">Show your LinkedIn-style student profile on /students &amp; /in/{profile.username}.</span></span>
                  <input type="checkbox" checked={profile.publicPublished} onChange={(e) => void handleTogglePublish(e.target.checked)} className="h-4 w-4 accent-[#2563EB]" />
                </label>
                <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200 p-4 text-sm">
                  <span><strong>Recruiter Discoverable</strong><br /><span className="text-xs text-slate-500">Allow authorized campus recruiters to discover you.</span></span>
                  <input type="checkbox" checked={profile.recruiterDiscoverable} onChange={(e) => updateProfile({ recruiterDiscoverable: e.target.checked })} className="h-4 w-4 accent-[#2563EB]" />
                </label>
              </div>
              <div className="grid gap-2.5 sm:grid-cols-3">
                {[
                  { key: 'showEmail', label: 'Show Email publicly' },
                  { key: 'showPhone', label: 'Show Phone publicly' },
                  { key: 'showCgpa', label: 'Show CGPA / Grade' },
                  { key: 'showEducation', label: 'Show Education' },
                  { key: 'showProjects', label: 'Show Projects' },
                  { key: 'showExperience', label: 'Show Experience' },
                  { key: 'showCredentials', label: 'Show Credentials' },
                ].map((item) => {
                  const k = item.key as keyof CareerIdProfile['visibility'];
                  return (
                    <label key={k} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2.5 text-xs font-medium">
                      <span>{item.label}</span>
                      <input type="checkbox" checked={profile.visibility[k]} onChange={(e) => updateProfile({ visibility: { ...profile.visibility, [k]: e.target.checked } }, true)} className="h-4 w-4 accent-[#2563EB]" />
                    </label>
                  );
                })}
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={publishing}
                  onClick={() => void handleSaveAndSync()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#4F46E5] px-4 py-2 text-xs font-bold text-white"
                >
                  <Save className="h-3.5 w-3.5" /> {publishing ? 'Syncing...' : 'Save Visibility & Sync'}
                </button>
              </div>
            </div>
          )}

          {tab === 'card' && (
            <div className="mx-auto max-w-md space-y-4">
              <div className={`overflow-hidden rounded-3xl bg-gradient-to-br ${cover.className} p-6 text-white shadow-xl`}>
                <div className="flex items-center justify-between text-xs font-bold tracking-wider text-blue-100">
                  <span>SYLLABUS INDIA</span>
                  <span>CAREER ID</span>
                </div>
                <div className="mt-5 flex items-center gap-4">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/20 text-xl font-bold backdrop-blur">{initials}</div>
                  <div>
                    <h3 className="text-xl font-bold">{profile.fullName || 'Your Name'}</h3>
                    <p className="text-xs text-blue-50">{profile.headline || 'Professional Headline'}</p>
                  </div>
                </div>
                <div className="mt-5 space-y-1 text-xs text-blue-50">
                  {profile.education[0] && <p>{profile.education[0].institution} · Class of {profile.education[0].graduationYear}</p>}
                  {profile.targetRoles[0] && <p>Target: {profile.targetRoles[0]}</p>}
                  <p className="pt-2 font-mono text-sm font-bold text-white">{profile.careerId}</p>
                </div>
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={copyShareUrl} className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#4F46E5] px-4 py-2.5 text-xs font-bold text-white">
                  <Copy className="h-3.5 w-3.5" /> Copy Portfolio Link
                </button>
                <button type="button" onClick={() => setPreviewOpen(true)} className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-700">
                  Preview
                </button>
              </div>
              <p className="text-center text-[11px] text-slate-500">
                This digital card is a Syllabus professional profile identifier — not a government-issued identity document or official university ID card.
              </p>
            </div>
          )}
        </div>
      </main>

      {/* Public Portfolio Preview Modal */}
      {previewOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white shadow-2xl">
            <div className={`bg-gradient-to-r ${cover.className} p-6 text-white`}>
              <div className="flex justify-between">
                <span className="font-mono text-xs">{profile.careerId}</span>
                <button type="button" onClick={() => setPreviewOpen(false)} className="rounded-full bg-white/20 px-3 py-0.5 text-xs font-bold">Close</button>
              </div>
              <h2 className="mt-4 text-2xl font-bold">{profile.fullName || 'Your Name'}</h2>
              <p className="text-sm text-blue-50">{profile.headline || 'Professional Headline'}</p>
            </div>
            <div className="space-y-4 p-6 text-sm">
              {profile.summary && <p className="text-slate-700">{profile.summary}</p>}
              {(profile.visibility.showEmail || profile.visibility.showPhone) && (
                <div className="flex flex-wrap gap-3 text-xs text-slate-600">
                  {profile.visibility.showEmail && profile.email && <span>Email: {profile.email}</span>}
                  {profile.visibility.showPhone && profile.phone && <span>Phone: {profile.phone}</span>}
                </div>
              )}
              {profile.skills.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold uppercase text-slate-500">Skills</h3>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {profile.skills.map((s) => <span key={s.id} className="rounded-md bg-blue-50 px-2.5 py-1 text-xs font-medium text-[#1D4ED8]">{s.name}</span>)}
                  </div>
                </div>
              )}
              {profile.visibility.showProjects && profile.projects.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold uppercase text-slate-500">Projects</h3>
                  {profile.projects.map((p) => <p key={p.id} className="mt-1 text-xs text-slate-700"><strong>{p.title}</strong> — {p.description}</p>)}
                </div>
              )}
              {profile.visibility.showEducation && profile.education.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold uppercase text-slate-500">Education</h3>
                  {profile.education.map((e) => (
                    <p key={e.id} className="mt-1 text-xs text-slate-700">
                      <strong>{e.institution}</strong> — {e.qualification} {e.branch} ({e.graduationYear})
                      {profile.visibility.showCgpa && e.grade ? ` · ${e.gradingSystem}: ${e.grade}` : ''}
                    </p>
                  ))}
                </div>
              )}
              <p className="border-t border-slate-100 pt-3 text-[11px] text-slate-400">
                Preview reflects your active Privacy &amp; Visibility settings.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
