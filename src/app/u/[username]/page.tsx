import CareerIdCard from '@/components/career-id/CareerIdCard';
import ShareProfileButton from '@/components/career-id/ShareProfileButton';
import { COVER_TEMPLATES, EVIDENCE_META, safeHttpUrl } from '@/lib/careerId';
import { getPublicStudentProfile } from '@/lib/server/careerIdStore';
import { careerIdPublicUrl } from '@/lib/server/careerIdUrl';
import { generateMetadata as buildMetadata } from '@/utils/generateMetaData';
import {
  ArrowLeft,
  Award,
  Briefcase,
  ExternalLink,
  FolderGit2,
  Globe,
  GraduationCap,
  IdCard,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Users,
} from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ username: string }>;
}): Promise<Metadata> {
  const { username } = await params;
  const student = await getPublicStudentProfile(username);
  if (!student) {
    return buildMetadata('Student Profile Not Found | Syllabus India', 'This student Career ID is private or does not exist.');
  }
  return buildMetadata(
    `${student.fullName} (@${student.username}) | Syllabus Career ID`,
    student.headline || `${student.fullName} on the Syllabus India Student Network.`,
    careerIdPublicUrl(student.username),
  );
}

export default async function PublicStudentProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const student = await getPublicStudentProfile(username);
  if (!student) { notFound(); }

  const cover = COVER_TEMPLATES.find((c) => c.id === student.coverTemplate) ?? COVER_TEMPLATES[0];
  const initials = student.fullName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('') || 'SY';
  const linkedin = safeHttpUrl(student.linkedinUrl);
  const github = safeHttpUrl(student.githubUrl);
  const portfolio = safeHttpUrl(student.portfolioUrl);

  return (
    <div className="min-h-screen career-public bg-[#F8FAFC] pt-32 pb-16 [overflow-wrap:anywhere] text-[#0F172A]">
      <div className="mx-auto max-w-[1120px] px-4 sm:px-6">
        {/* Top Nav Breadcrumb */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
          <Link
            href="/students"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Student Network
          </Link>
          <span className="inline-flex items-center gap-1 text-slate-500">
            <ShieldCheck className="h-3.5 w-3.5 text-[#10B981]" /> Public Career ID
          </span>
        </div>

        {/* Public profile identity */}
        <section className="isolate overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className={`relative h-40 bg-gradient-to-r ${cover.className} p-5 sm:h-48`}>
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_85%_25%,rgba(255,255,255,0.22),transparent_48%)]"
            />
            <span className="relative inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 font-mono text-xs font-bold text-white backdrop-blur">
              <IdCard className="h-3.5 w-3.5" /> {student.careerId}
            </span>
          </div>
          <div className="px-4 pb-6 sm:px-6">
            <div className="relative -mt-16 flex flex-wrap items-end justify-between gap-4">
              <div className="flex h-24 w-24 items-center justify-center rounded-3xl border-4 border-white bg-gradient-to-br from-[#2563EB] to-[#4F46E5] text-3xl font-bold text-white shadow-lg sm:h-28 sm:w-28">
                {initials}
              </div>
              <div className="flex flex-wrap gap-2 pb-1">
                <ShareProfileButton username={student.username} canonicalUrl={process.env.NODE_ENV === 'development' ? undefined : careerIdPublicUrl(student.username)} />
                <a href="#career-card-label" className="inline-flex min-h-9 items-center rounded-xl bg-[#24365f] px-4 text-xs font-semibold text-white">QR card</a>
                {linkedin && (
                  <a
                    href={linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#0A66C2] px-4 py-2 text-xs font-bold text-white hover:opacity-95"
                  >
                    LinkedIn <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
                {github && (
                  <a
                    href={github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F172A] px-4 py-2 text-xs font-bold text-white hover:opacity-95"
                  >
                    GitHub <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
                {portfolio && (
                  <a
                    href={portfolio}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-4 py-2 text-xs font-bold text-[#1D4ED8] hover:bg-blue-100"
                  >
                    <Globe className="h-3.5 w-3.5" /> Portfolio
                  </a>
                )}
              </div>
            </div>

            <div className="mt-4 grid gap-4 lg:grid-cols-12">
              <div className="space-y-2 lg:col-span-8">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="break-words text-3xl font-semibold tracking-tight text-[#0F172A] sm:text-4xl">{student.fullName}</h1>
                  <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-bold text-[#1D4ED8] border border-blue-100">
                    {student.careerStage || 'Syllabus member'}
                  </span>
                  <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                    {student.availability}
                  </span>
                </div>
                <p className="text-base text-slate-700">
                  {student.headline || 'Syllabus India Student Member'}
                </p>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-500">
                  <span className="font-mono text-xs text-[#2563EB]">@{student.username}</span>
                  {(student.city || student.country) && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" /> {[student.city, student.country].filter(Boolean).join(', ')}
                    </span>
                  )}
                  {student.hasResume && (
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                      Resume Attached
                    </span>
                  )}
                </div>
              </div>
              {student.education[0] && (
                <div className="flex items-start gap-3 rounded-2xl border border-slate-100 bg-slate-50 p-4 lg:col-span-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-[#1D4ED8]">
                    <GraduationCap className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-[#0F172A]">{student.education[0].institution}</p>
                    <p className="text-xs text-slate-600">
                      {student.education[0].qualification} {student.education[0].branch ? `· ${student.education[0].branch}` : ''}
                    </p>
                    {student.education[0].graduationYear && (
                      <p className="text-[11px] text-slate-500">Class of {student.education[0].graduationYear}</p>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Two-Column LinkedIn-Style Body */}
        <div className="mt-4 grid gap-4 sm:mt-6 sm:gap-5 lg:gap-6 lg:grid-cols-12">
          {/* Main Left Column */}
          <div className="min-w-0 space-y-4 sm:space-y-6 lg:col-span-8">
            {student.summary && (
              <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
                <h2 className="text-lg font-bold text-[#0F172A]">About</h2>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                  {student.summary}
                </p>
              </section>
            )}

            {student.experiences.length > 0 && (
              <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
                <h2 className="flex items-center gap-2 text-lg font-bold text-[#0F172A]">
                  <Briefcase className="h-5 w-5 text-[#2563EB]" /> Experience
                </h2>
                <div className="mt-4 divide-y divide-slate-100">
                  {student.experiences.map((exp) => (
                    <div key={exp.id} className="py-4 first:pt-0 last:pb-0">
                      <h3 className="text-sm font-bold text-[#0F172A]">{exp.title}</h3>
                      <p className="text-xs font-medium text-slate-700">
                        {exp.organization} · {exp.type} · {exp.workMode}
                      </p>
                      {exp.period && <p className="text-xs text-slate-500">{exp.period}</p>}
                      {exp.description && <p className="mt-2 text-sm text-slate-600">{exp.description}</p>}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {student.projects.length > 0 && (
              <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
                <h2 className="flex items-center gap-2 text-lg font-bold text-[#0F172A]">
                  <FolderGit2 className="h-5 w-5 text-[#2563EB]" /> Projects
                </h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  {student.projects.map((p) => {
                    const pGit = safeHttpUrl(p.githubUrl);
                    const pLive = safeHttpUrl(p.liveUrl);
                    return (
                      <div key={p.id} className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="text-sm font-bold text-[#0F172A]">{p.title}</h3>
                          <span className="rounded bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-500 border border-slate-200">
                            {p.category}
                          </span>
                        </div>
                        {p.description && <p className="mt-1.5 text-xs text-slate-600">{p.description}</p>}
                        {p.techStack.length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-1">
                            {p.techStack.map((t) => (
                              <span key={t} className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-[#1D4ED8]">
                                {t}
                              </span>
                            ))}
                          </div>
                        )}
                        {(pGit || pLive) && (
                          <div className="mt-3 flex gap-3 text-xs font-semibold text-[#2563EB]">
                            {pGit && <a href={pGit} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:underline">Code <ExternalLink className="h-3 w-3" /></a>}
                            {pLive && <a href={pLive} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:underline">Live Demo <ExternalLink className="h-3 w-3" /></a>}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {student.education.length > 0 && (
              <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
                <h2 className="flex items-center gap-2 text-lg font-bold text-[#0F172A]">
                  <GraduationCap className="h-5 w-5 text-[#2563EB]" /> Education
                </h2>
                <div className="mt-4 divide-y divide-slate-100">
                  {student.education.map((edu) => (
                    <div key={edu.id} className="py-3.5 first:pt-0 last:pb-0">
                      <h3 className="text-sm font-bold text-[#0F172A]">{edu.institution}</h3>
                      <p className="text-xs text-slate-700">
                        {edu.qualification}{edu.branch ? `, ${edu.branch}` : ''}
                      </p>
                      <p className="text-xs text-slate-500">
                        {edu.status}{edu.graduationYear ? ` · Class of ${edu.graduationYear}` : ''}
                        {edu.grade ? ` · ${edu.gradingSystem}: ${edu.grade}` : ''}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {student.skills.length > 0 && (
              <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
                <h2 className="flex items-center gap-2 text-lg font-bold text-[#0F172A]">
                  <ShieldCheck className="h-5 w-5 text-[#2563EB]" /> Skills Passport
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Honest evidence labels show whether each skill is self-reported, course-completed, assessed, or demonstrated in a project.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {student.skills.map((s) => (
                    <span
                      key={s.id}
                      className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs"
                    >
                      <strong className="text-[#0F172A]">{s.name}</strong>
                      <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${EVIDENCE_META[s.evidence].cls}`}>
                        {EVIDENCE_META[s.evidence].label}
                      </span>
                    </span>
                  ))}
                </div>
              </section>
            )}

            {student.credentials.length > 0 && (
              <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
                <h2 className="flex items-center gap-2 text-lg font-bold text-[#0F172A]">
                  <Award className="h-5 w-5 text-[#2563EB]" /> Licenses &amp; Certifications
                </h2>
                <div className="mt-4 space-y-3">
                  {student.credentials.map((c) => {
                    const vUrl = safeHttpUrl(c.verifyUrl);
                    return (
                      <div key={c.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50 p-3.5">
                        <div>
                          <p className="text-sm font-bold text-[#0F172A]">{c.name}</p>
                          <p className="text-xs text-slate-600">
                            {c.issuer}{c.issueDate ? ` · ${c.issueDate}` : ''}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-semibold capitalize text-slate-600 border border-slate-200">
                            {c.status}
                          </span>
                          {vUrl && (
                            <a href={vUrl} target="_blank" rel="noopener noreferrer" className="text-xs font-bold text-[#2563EB] hover:underline">
                              Verify
                            </a>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}
          </div>

          {/* Right Sidebar */}
          <aside className="min-w-0 space-y-4 sm:space-y-6 lg:col-span-4">
            <CareerIdCard username={student.username} />
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="text-sm font-bold text-[#0F172A]">Career Preferences</h2>
              <div className="mt-3 space-y-3 text-xs">
                <div>
                  <p className="text-slate-500">Availability</p>
                  <p className="mt-0.5 font-semibold text-emerald-700">{student.availability}</p>
                </div>
                <div>
                  <p className="text-slate-500">Preferred Work Mode</p>
                  <p className="mt-0.5 font-semibold text-[#0F172A]">{student.preferredWorkMode}</p>
                </div>
                {student.targetRoles.length > 0 && (
                  <div>
                    <p className="text-slate-500">Target Roles</p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {student.targetRoles.map((r) => (
                        <span key={r} className="rounded-full bg-blue-50 px-2.5 py-0.5 font-semibold text-[#1D4ED8]">
                          {r}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {(student.email || student.phone || linkedin || github || portfolio) && (
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <h2 className="text-sm font-bold text-[#0F172A]">Contact &amp; Links</h2>
                <div className="mt-3 space-y-2.5 text-xs">
                  {student.email && (
                    <a href={`mailto:${student.email}`} className="flex items-center gap-2 text-slate-700 hover:text-[#2563EB]">
                      <Mail className="h-4 w-4 text-[#2563EB]" /> {student.email}
                    </a>
                  )}
                  {student.phone && (
                    <p className="flex items-center gap-2 text-slate-700">
                      <Phone className="h-4 w-4 text-[#2563EB]" /> {student.phone}
                    </p>
                  )}
                  {linkedin && (
                    <a href={linkedin} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-[#1D4ED8] hover:underline">
                      <ExternalLink className="h-4 w-4" /> LinkedIn Profile
                    </a>
                  )}
                  {github && (
                    <a href={github} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-slate-800 hover:underline">
                      <ExternalLink className="h-4 w-4" /> GitHub Profile
                    </a>
                  )}
                  {portfolio && (
                    <a href={portfolio} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-[#1D4ED8] hover:underline">
                      <Globe className="h-4 w-4" /> Portfolio Website
                    </a>
                  )}
                </div>
              </div>
            )}

            <div className={`overflow-hidden rounded-2xl bg-gradient-to-br ${cover.className} p-5 text-white shadow-md`}>
              <div className="flex items-center justify-between text-[10px] font-bold tracking-wider text-blue-100">
                <span>SYLLABUS INDIA</span>
                <span>CAREER ID</span>
              </div>
              <p className="mt-4 font-mono text-base font-bold">{student.careerId}</p>
              <p className="mt-1 text-xs text-blue-100">Profile updated {new Date(student.updatedAt).toLocaleDateString('en-IN')}</p>
              <Link
                href="/career-id"
                className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs font-bold text-[#1D4ED8] hover:bg-blue-50"
              >
                <Users className="h-3.5 w-3.5" /> Build Your Own Career ID
              </Link>
            </div>
          </aside>
        </div>

      </div>
    </div>
  );
}
