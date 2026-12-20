'use client';

import {
  CAREER_PROFILES,
  type AtsReport,
  type CareerProfileId,
  type FindingSeverity,
} from '@/lib/atsStudio';
import {
  applyParsedResumeToCareerId,
  type ParsedResumeFields,
} from '@/lib/resumeAutoFill';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Download,
  FileText,
  ShieldCheck,
  Sparkles,
  Upload,
} from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

type ResultTab = 'overview' | 'checks' | 'job_match' | 'extracted';

function ScoreRing({ score }: { score: number }) {
  const r = 56;
  const c = 2 * Math.PI * r;
  const offset = c - (Math.max(0, Math.min(100, score)) / 100) * c;
  const color = score >= 80 ? '#0D9488' : score >= 60 ? '#d97706' : '#dc2626';
  return (
    <div className="relative flex size-36 shrink-0 items-center justify-center">
      <svg viewBox="0 0 132 132" className="size-full -rotate-90" aria-hidden="true">
        <circle cx="66" cy="66" r={r} fill="none" stroke="#e2e8f0" strokeWidth="10" />
        <circle
          cx="66"
          cy="66"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          className="transition-all duration-700"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-bold text-[#101828] tabular-nums">{score}</span>
        <span className="text-[11px] font-medium text-[#667085]">/ 100</span>
      </div>
    </div>
  );
}

const SEV_STYLE: Record<FindingSeverity, string> = {
  critical: 'bg-red-50 text-red-700 border-red-200',
  high: 'bg-amber-50 text-amber-800 border-amber-200',
  medium: 'bg-blue-50 text-blue-700 border-blue-200',
  low: 'bg-slate-50 text-slate-700 border-slate-200',
  pass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

export default function PublicAtsCheckerPage() {
  const [inputMode, setInputMode] = useState<'paste' | 'file'>('file');
  const [file, setFile] = useState<File | null>(null);
  const [resumeText, setResumeText] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [careerProfile, setCareerProfile] = useState<CareerProfileId>('fresher');
  const [busy, setBusy] = useState(false);
  const [stage, setStage] = useState('');
  const [error, setError] = useState('');
  const [report, setReport] = useState<AtsReport | null>(null);
  const [parsedFields, setParsedFields] = useState<ParsedResumeFields | null>(null);
  const [autoFillMsg, setAutoFillMsg] = useState('');
  const [tab, setTab] = useState<ResultTab>('overview');

  const analyze = async () => {
    setError('');
    setBusy(true);
    setStage('Validating and extracting resume content…');
    try {
      const fd = new FormData();
      fd.append('careerProfile', careerProfile);
      fd.append('jobDescription', jobDescription);
      if (inputMode === 'paste') {
        fd.append('resumeText', resumeText);
      } else if (file) {
        fd.append('file', file);
      } else if (resumeText.trim()) {
        fd.append('resumeText', resumeText);
      } else {
        setError('Upload a resume file or switch to Paste Text.');
        setBusy(false);
        return;
      }
      const res = await fetch('/api/ats/analyze', { method: 'POST', body: fd });
      const data = (await res.json()) as { report?: AtsReport; parsed?: ParsedResumeFields; error?: string };
      if (!res.ok || !data.report) {
        setError(data.error || 'Could not analyze resume.');
        return;
      }
      setReport(data.report);
      setParsedFields(data.parsed ?? null);
      setAutoFillMsg('');
      setTab('overview');
    } catch {
      setError('Could not reach the ATS analyzer.');
    } finally {
      setBusy(false);
      setStage('');
    }
  };

  const downloadBasicReport = () => {
    if (!report) { return; }
    const lines = [
      `Syllabus ATS Studio Report (${report.scoringVersion})`,
      `File: ${report.fileName}`,
      `Profile: ${CAREER_PROFILES[report.careerProfile].label}`,
      `Estimated ATS & Quality Score: ${report.overallScore}/100 (${report.classification})`,
      `Words: ${report.wordCount} | Bullets: ${report.bulletCount}`,
      '',
      'CATEGORY SCORES:',
      ...report.categories.map((c) => `- ${c.label}: ${c.score}/${c.weight} (${c.percent}%)`),
      '',
      'FINDINGS:',
      ...report.findings.map((f) => `[${f.severity.toUpperCase()}] ${f.title}: ${f.detail}${f.suggestion ? ` -> ${f.suggestion}` : ''}`),
      '',
      ...(report.jobMatch
        ? [
            `TARGET JOB MATCH: ${report.jobMatch.score}%`,
            `Matched skills: ${report.jobMatch.matchedSkills.join(', ') || 'None'}`,
            `Missing evidence: ${report.jobMatch.missingSkills.join(', ') || 'None'}`,
          ]
        : []),
      '',
      'Note: Estimated compatibility score only — not a guaranteed employer ATS result.',
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `syllabus-ats-report-${report.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const passedCount = report?.findings.filter((f) => f.severity === 'pass').length ?? 0;
  const issueCount = report?.findings.filter((f) => f.severity !== 'pass').length ?? 0;

  return (
    <main className="main-container space-y-10 py-28 md:py-32">
      {/* Split Hero & Upload Interface */}
      <section className="grid items-start gap-8 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#CCFBF1] px-3.5 py-1 text-xs font-semibold text-[#075E63]">
            <Sparkles className="size-3.5" /> Free Public ATS Checker · v2.0
          </span>
          <h1 className="text-heading-2 font-bold tracking-tight text-[#101828]">
            Your resume deserves a better chance.
          </h1>
          <p className="text-sm leading-relaxed text-[#667085] md:text-base">
            Check estimated ATS compatibility, verify section parsing, and match your resume against any job description — with no account required.
          </p>
          <ul className="space-y-2 text-xs font-medium text-[#101828]">
            <li className="flex items-center gap-2"><CheckCircle2 className="size-4 text-[#0D9488]" /> Deterministic scoring — no fake or random scores</li>
            <li className="flex items-center gap-2"><CheckCircle2 className="size-4 text-[#0D9488]" /> Separate Job Match score vs General Resume score</li>
            <li className="flex items-center gap-2"><CheckCircle2 className="size-4 text-[#0D9488]" /> Private analysis · no sign-in needed</li>
            <li className="flex items-center gap-2"><CheckCircle2 className="size-4 text-[#0D9488]" /> Actionable improvement checklist</li>
          </ul>
          <div className="flex flex-wrap gap-3 pt-1">
            <Link href="/dashboard/student/resume-builder" className="inline-flex items-center gap-1.5 rounded-full border border-stroke-3 bg-white px-5 py-2.5 text-xs font-semibold text-[#101828] hover:border-[#0D9488]">
              Open Resume Builder <ArrowRight className="size-3.5" />
            </Link>
            <Link href="/mentors" className="inline-flex items-center gap-1.5 rounded-full border border-teal-200 bg-[#F0FDFA] px-5 py-2.5 text-xs font-semibold text-[#075E63]">
              Book Mentor CV Review
            </Link>
          </div>
        </div>

        {/* Upload / Paste Card */}
        <div className="rounded-3xl border border-stroke-3 bg-white p-6 shadow-lg lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-1.5 rounded-full bg-[#F1F5F9] p-1">
              <button type="button" onClick={() => setInputMode('file')} className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold transition ${inputMode === 'file' ? 'bg-white text-[#075E63] shadow-2xs' : 'text-[#667085]'}`}>
                Upload File
              </button>
              <button type="button" onClick={() => setInputMode('paste')} className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold transition ${inputMode === 'paste' ? 'bg-white text-[#075E63] shadow-2xs' : 'text-[#667085]'}`}>
                Paste Text
              </button>
            </div>
            <select
              aria-label="Career profile"
              value={careerProfile}
              onChange={(e) => setCareerProfile(e.target.value as CareerProfileId)}
              className="rounded-full border border-stroke-3 bg-white px-3.5 py-1.5 text-xs font-medium text-[#101828]">
              {Object.entries(CAREER_PROFILES).map(([id, cfg]) => (
                <option key={id} value={id}>{cfg.label}</option>
              ))}
            </select>
          </div>

          {inputMode === 'file' ? (
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-teal-300 bg-[#F0FDFA]/60 px-6 py-10 text-center transition hover:bg-[#F0FDFA]">
              <Upload className="size-8 text-[#0D9488]" />
              <p className="mt-2 text-sm font-semibold text-[#101828]">
                {file ? file.name : 'Click to upload or drop your resume'}
              </p>
              <p className="mt-1 text-xs text-[#667085]">PDF, DOCX, DOC, TXT, MD · Max 10 MB</p>
              <input
                type="file"
                accept=".pdf,.doc,.docx,.txt,.md"
                className="sr-only"
                onChange={(e) => { setFile(e.target.files?.[0] ?? null); setError(''); }}
              />
            </label>
          ) : (
            <textarea
              rows={7}
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              placeholder="Paste your complete resume text here (Summary, Education, Experience, Projects, Skills)..."
              className="w-full rounded-2xl border border-stroke-3 bg-[#F8FAFC] p-3.5 text-xs text-[#101828] outline-none focus:border-[#0D9488] focus:bg-white"
            />
          )}

          <div>
            <label className="block text-xs font-semibold text-[#101828]">
              Target job description <span className="font-normal text-[#667085]">(optional — unlocks Job Match score)</span>
            </label>
            <textarea
              rows={3}
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste the job posting to compare required skills and missing evidence..."
              className="mt-1.5 w-full rounded-2xl border border-stroke-3 bg-[#F8FAFC] p-3 text-xs text-[#101828] outline-none focus:border-[#0D9488] focus:bg-white"
            />
          </div>

          {error && (
            <div role="alert" className="flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">
              <AlertCircle className="mt-0.5 size-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="button"
            disabled={busy}
            onClick={analyze}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#0D9488] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#075E63] disabled:opacity-55">
            {busy ? stage || 'Analyzing…' : <>Analyze my resume <ArrowRight className="size-4" /></>}
          </button>
          <p className="flex items-center justify-center gap-1.5 text-[11px] text-[#667085]">
            <ShieldCheck className="size-3.5 text-[#0D9488]" /> Estimated compatibility score only — never a guaranteed employer result.
          </p>
        </div>
      </section>

      {/* Results Viewer */}
      {report && (
        <section className="space-y-6 rounded-3xl border border-stroke-3 bg-white p-6 shadow-1 md:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stroke-4 pb-6">
            <div className="flex flex-wrap items-center gap-5">
              <ScoreRing score={report.overallScore} />
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1 rounded-full bg-[#F0FDFA] px-2.5 py-0.5 text-[11px] font-semibold text-[#075E63]">
                  <FileText className="size-3" /> {report.fileName} · {report.scoringVersion}
                </span>
                <h2 className="text-heading-4 font-bold text-[#101828]">{report.classification}</h2>
                <p className="text-xs text-[#667085]">
                  {passedCount} checks passed · {issueCount} improvement(s) · {report.wordCount} words · {report.bulletCount} bullets
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={downloadBasicReport} className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-stroke-3 bg-white px-4 py-2 text-xs font-semibold text-[#101828] hover:border-[#0D9488]">
                <Download className="size-3.5" /> Download Report
              </button>
              <Link href="/login?next=/dashboard/student/resume-builder" className="inline-flex items-center gap-1.5 rounded-full bg-[#0D9488] px-5 py-2 text-xs font-semibold text-white hover:bg-[#075E63]">
                Improve my resume <ArrowRight className="size-3.5" />
              </Link>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-teal-200 bg-[#F0FDFA] p-4">
            <div className="space-y-0.5 text-xs text-[#075E63]">
              <p className="font-bold">
                {parsedFields && parsedFields.extractedFieldCount > 0
                  ? `Detected ${parsedFields.extractedFieldCount} profile sections ready to auto-fill`
                  : 'Resume analyzed — sync it to your Career ID'}
              </p>
              {parsedFields && (
                <p className="text-[#0f766e]">
                  {[
                    parsedFields.fullName && `Name: ${parsedFields.fullName}`,
                    parsedFields.email && 'Email',
                    parsedFields.phone && 'Phone',
                    parsedFields.skills.length > 0 && `${parsedFields.skills.length} skills`,
                    parsedFields.education.length > 0 && 'Education',
                    parsedFields.projects.length > 0 && `${parsedFields.projects.length} projects`,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
              )}
              {autoFillMsg && <p className="font-semibold text-emerald-700">✓ {autoFillMsg}</p>}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {parsedFields && (
                <button
                  type="button"
                  onClick={() => {
                    const { updatedFields } = applyParsedResumeToCareerId(parsedFields, report.fileName);
                    setAutoFillMsg(updatedFields.length ? `Auto-filled: ${updatedFields.join(', ')}` : 'Resume linked to Career ID.');
                  }}
                  className="cursor-pointer rounded-full bg-[#075E63] px-4 py-2 text-xs font-bold text-white hover:bg-[#064e52]"
                >
                  Auto-Fill My Career ID
                </button>
              )}
              <Link href="/career-id" className="rounded-full border border-teal-300 bg-white px-4 py-2 text-xs font-semibold text-[#075E63] hover:bg-teal-50">
                Open Career ID
              </Link>
            </div>
          </div>

          {/* Category Score Bars */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {report.categories.map((c) => (
              <div key={c.id} className="space-y-1.5 rounded-2xl border border-stroke-4 bg-[#F8FAFC] p-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#101828]">{c.label}</span>
                  <span className="font-bold text-[#075E63] tabular-nums">{c.score}/{c.weight} ({c.percent}%)</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${c.percent >= 80 ? 'bg-[#0D9488]' : c.percent >= 60 ? 'bg-amber-500' : 'bg-red-500'}`}
                    style={{ width: `${c.percent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Tabs */}
          <div className="flex flex-wrap gap-2 border-b border-stroke-4 pb-3">
            {[
              { id: 'overview', label: 'Overview & Priority Fixes' },
              { id: 'checks', label: `All Checks (${report.findings.length})` },
              { id: 'job_match', label: report.jobMatch ? `Job Match (${report.jobMatch.score}%)` : 'Job Match' },
              { id: 'extracted', label: 'Extracted Text' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id as ResultTab)}
                className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold transition ${tab === t.id ? 'bg-[#075E63] text-white' : 'bg-[#F1F5F9] text-[#667085]'}`}>
                {t.label}
              </button>
            ))}
          </div>

          {(tab === 'overview' || tab === 'checks') && (
            <div className="space-y-2.5">
              {(tab === 'overview' ? report.findings.filter((f) => f.severity !== 'pass') : report.findings).map((f) => (
                <div key={f.id} className={`flex flex-col gap-1 rounded-2xl border p-4 text-xs ${SEV_STYLE[f.severity]}`}>
                  <div className="flex items-center justify-between gap-2">
                    <p className="inline-flex items-center gap-1.5 font-semibold">
                      {f.severity === 'pass' ? <CheckCircle2 className="size-4" /> : <AlertTriangle className="size-4" />}
                      {f.title}
                    </p>
                    <span className="uppercase tracking-wider text-[10px] font-bold">{f.severity}</span>
                  </div>
                  <p className="opacity-90">{f.detail}</p>
                  {f.suggestion && <p className="font-medium">Suggestion: {f.suggestion}</p>}
                </div>
              ))}
              {tab === 'overview' && issueCount === 0 && (
                <p className="py-6 text-center text-sm font-medium text-emerald-700">No priority issues detected! Consider adding a target job description to check role alignment.</p>
              )}
            </div>
          )}

          {tab === 'job_match' && (
            report.jobMatch ? (
              <div className="space-y-4">
                <div className="rounded-2xl border border-teal-200 bg-[#F0FDFA] p-5">
                  <p className="text-xs font-semibold text-[#075E63] uppercase">Separate Target Job Match</p>
                  <p className="mt-1 text-3xl font-bold text-[#101828]">{report.jobMatch.score}%</p>
                  <p className="mt-1 text-xs text-[#667085]">{report.jobMatch.note}</p>
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4">
                    <p className="text-xs font-semibold text-emerald-800">Matched Skills ({report.jobMatch.matchedSkills.length})</p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {report.jobMatch.matchedSkills.length ? report.jobMatch.matchedSkills.map((s) => (
                        <span key={s} className="rounded-full bg-white px-2.5 py-0.5 text-xs font-medium text-emerald-700">{s}</span>
                      )) : <span className="text-xs text-emerald-700/75">None matched yet.</span>}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-4">
                    <p className="text-xs font-semibold text-amber-900">Missing Evidence ({report.jobMatch.missingSkills.length})</p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {report.jobMatch.missingSkills.length ? report.jobMatch.missingSkills.map((s) => (
                        <span key={s} className="rounded-full bg-white px-2.5 py-0.5 text-xs font-medium text-amber-800">{s}</span>
                      )) : <span className="text-xs text-amber-800/75">All detected job skills appear in your resume!</span>}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <p className="py-8 text-center text-xs text-[#667085]">Paste a target job description above and re-analyze to view skill matching.</p>
            )
          )}

          {tab === 'extracted' && (
            <pre className="max-h-80 overflow-auto rounded-2xl border border-stroke-4 bg-[#F8FAFC] p-4 font-mono text-xs leading-relaxed text-[#101828] whitespace-pre-wrap">
              {report.extractedTextPreview}
            </pre>
          )}
        </section>
      )}
    </main>
  );
}
