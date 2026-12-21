import {
  CAREER_STAGES,
  type CareerIdProfile,
  type CoverTemplateId,
  type CredentialRecord,
  type EducationRecord,
  type ExperienceRecord,
  type ProjectRecord,
  type SkillEntry,
  safeHttpUrl,
} from '@/lib/careerId';
import { dbConfigured, dbReady, query } from '@/lib/server/db';
import { validateUsername, normalizeUsername } from '@/lib/username';
import { randomUUID } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

/** Strictly privacy-filtered public student profile for LinkedIn-style `/students` & `/u/[username]`. */
export interface PublicStudentProfile {
  careerId: string;
  careerStage?: CareerIdProfile['careerStage'];
  username: string;
  fullName: string;
  headline: string;
  summary: string;
  city: string;
  country: string;
  coverTemplate: CoverTemplateId;
  availability: CareerIdProfile['availability'];
  targetRoles: string[];
  preferredWorkMode: CareerIdProfile['preferredWorkMode'];
  hasResume: boolean;
  email?: string;
  phone?: string;
  linkedinUrl: string;
  githubUrl: string;
  portfolioUrl: string;
  education: Array<Omit<EducationRecord, 'grade'> & { grade?: string }>;
  skills: SkillEntry[];
  experiences: ExperienceRecord[];
  projects: ProjectRecord[];
  credentials: CredentialRecord[];
  updatedAt: string;
}

const VALID_COVERS: CoverTemplateId[] = ['minimal', 'developer', 'ai', 'electronics', 'vlsi', 'cloud'];
const VALID_AVAILABILITY: CareerIdProfile['availability'][] = [
  'Open to opportunities',
  'Actively looking',
  'Seeking internships',
  'Open to freelance',
  'Not looking',
];
const VALID_WORK_MODES: CareerIdProfile['preferredWorkMode'][] = ['Remote', 'Hybrid', 'On-site', 'Any'];

const DATA_DIR = path.join(process.cwd(), '.data');
const DATA_FILE = path.join(DATA_DIR, 'career-id-directory.json');

type DirectoryEntry = { ownerId?: string; published: boolean; profile: PublicStudentProfile };
const localAllowed = process.env.NODE_ENV !== 'production' && !dbConfigured;

function readLocalFile(): Map<string, DirectoryEntry> {
  try {
    const rows = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8')) as Array<DirectoryEntry | PublicStudentProfile>;
    const entries = rows.map(row => 'profile' in row ? row : {profile: row, published: true});
    return new Map(entries.map(entry => [entry.profile.username, entry]));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') { return new Map(); }
    throw error;
  }
}

function writeLocalFile(entries: Map<string, DirectoryEntry>) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const temporary = DATA_FILE + '.' + randomUUID() + '.tmp';
  fs.writeFileSync(temporary, JSON.stringify([...entries.values()]), {encoding: 'utf8', mode: 0o600});
  fs.renameSync(temporary, DATA_FILE);
}

const cleanStr = (v: unknown, max: number): string =>
  typeof v === 'string' ? v.trim().slice(0, max) : '';

const cleanUrl = (v: unknown): string => {
  if (typeof v !== 'string') { return ''; }
  return safeHttpUrl(v) ?? '';
};

export function sanitizeToPublicProfile(raw: Partial<CareerIdProfile>): PublicStudentProfile | null {
  const usernameCheck = validateUsername(cleanStr(raw.username, 40));
  if (!usernameCheck.valid) { return null; }
  const username = usernameCheck.normalized;

  const fullName = cleanStr(raw.fullName, 120);
  if (!fullName) { return null; }

  const vis = raw.visibility ?? {
    showEmail: false,
    showPhone: false,
    showCgpa: false,
    showEducation: true,
    showProjects: true,
    showExperience: true,
    showCredentials: true,
  };

  const coverTemplate = VALID_COVERS.includes(raw.coverTemplate as CoverTemplateId)
    ? (raw.coverTemplate as CoverTemplateId)
    : 'minimal';

  const availability = VALID_AVAILABILITY.includes(raw.availability as CareerIdProfile['availability'])
    ? (raw.availability as CareerIdProfile['availability'])
    : 'Open to opportunities';

  const preferredWorkMode = VALID_WORK_MODES.includes(raw.preferredWorkMode as CareerIdProfile['preferredWorkMode'])
    ? (raw.preferredWorkMode as CareerIdProfile['preferredWorkMode'])
    : 'Any';

  const education = vis.showEducation && Array.isArray(raw.education)
    ? raw.education.slice(0, 8).map((e, i) => ({
        id: cleanStr(e?.id, 40) || `edu-${i}`,
        institution: cleanStr(e?.institution, 160),
        qualification: cleanStr(e?.qualification, 80),
        branch: cleanStr(e?.branch, 100),
        graduationYear: cleanStr(e?.graduationYear, 12),
        gradingSystem: (['CGPA', 'GPA', 'Percentage'].includes(String(e?.gradingSystem))
          ? e.gradingSystem
          : 'CGPA') as EducationRecord['gradingSystem'],
        ...(vis.showCgpa && e?.grade ? { grade: cleanStr(e.grade, 20) } : {}),
        status: (['Studying', 'Graduated', 'Completed'].includes(String(e?.status))
          ? e.status
          : 'Studying') as EducationRecord['status'],
      })).filter((e) => e.institution || e.qualification)
    : [];

  const skills = Array.isArray(raw.skills)
    ? raw.skills.slice(0, 40).map((s, i) => ({
        id: cleanStr(s?.id, 40) || `sk-${i}`,
        name: cleanStr(s?.name, 60),
        category: cleanStr(s?.category, 40) || 'Technical',
        evidence: ([
          'self-reported',
          'learning',
          'course-completed',
          'assessed',
          'project-demonstrated',
          'credential-verified',
        ].includes(String(s?.evidence))
          ? (s.evidence === 'credential-verified' || s.evidence === 'assessed' ? 'self-reported' : s.evidence)
          : 'self-reported') as SkillEntry['evidence'],
      })).filter((s) => s.name)
    : [];

  const experiences = vis.showExperience && Array.isArray(raw.experiences)
    ? raw.experiences.slice(0, 12).map((x, i) => ({
        id: cleanStr(x?.id, 40) || `exp-${i}`,
        organization: cleanStr(x?.organization, 140),
        title: cleanStr(x?.title, 120),
        type: ([
          'Internship',
          'Full-time',
          'Part-time',
          'Freelance',
          'Research',
          'Volunteering',
          'Club Leadership',
        ].includes(String(x?.type))
          ? x.type
          : 'Internship') as ExperienceRecord['type'],
        period: cleanStr(x?.period, 60),
        workMode: (['Remote', 'Hybrid', 'On-site'].includes(String(x?.workMode))
          ? x.workMode
          : 'Remote') as ExperienceRecord['workMode'],
        description: cleanStr(x?.description, 800),
      })).filter((x) => x.organization || x.title)
    : [];

  const projects = vis.showProjects && Array.isArray(raw.projects)
    ? raw.projects.slice(0, 15).map((p, i) => ({
        id: cleanStr(p?.id, 40) || `prj-${i}`,
        title: cleanStr(p?.title, 120),
        category: (['Personal', 'Academic', 'Professional', 'Research'].includes(String(p?.category))
          ? p.category
          : 'Personal') as ProjectRecord['category'],
        description: cleanStr(p?.description, 800),
        techStack: Array.isArray(p?.techStack)
          ? p.techStack.map((t) => cleanStr(t, 40)).filter(Boolean).slice(0, 12)
          : [],
        githubUrl: cleanUrl(p?.githubUrl),
        liveUrl: cleanUrl(p?.liveUrl),
      })).filter((p) => p.title)
    : [];

  const credentials = vis.showCredentials && Array.isArray(raw.credentials)
    ? raw.credentials.slice(0, 20).map((c, i) => ({
        id: cleanStr(c?.id, 40) || `crd-${i}`,
        name: cleanStr(c?.name, 140),
        issuer: cleanStr(c?.issuer, 120),
        issueDate: cleanStr(c?.issueDate, 40),
        credentialCode: cleanStr(c?.credentialCode, 60),
        verifyUrl: cleanUrl(c?.verifyUrl),
        status: (['self-reported', 'pending', 'verified'].includes(String(c?.status))
          ? (c.status === 'verified' ? 'self-reported' : c.status)
          : 'self-reported') as CredentialRecord['status'],
      })).filter((c) => c.name)
    : [];

  return {
    careerId: cleanStr(raw.careerId, 32) || 'SYL-STUDENT',
    username,
    careerStage: raw.careerStage && CAREER_STAGES.includes(raw.careerStage) ? raw.careerStage : undefined,
    fullName,
    headline: cleanStr(raw.headline, 180),
    summary: cleanStr(raw.summary, 1500),
    city: cleanStr(raw.city, 80),
    country: cleanStr(raw.country, 80) || 'India',
    coverTemplate,
    availability,
    targetRoles: Array.isArray(raw.targetRoles)
      ? raw.targetRoles.map((r) => cleanStr(r, 60)).filter(Boolean).slice(0, 10)
      : [],
    preferredWorkMode,
    hasResume: Boolean(raw.hasResume),
    ...(vis.showEmail === true && raw.email ? { email: cleanStr(raw.email, 160) } : {}),
    ...(vis.showPhone === true && raw.phone ? { phone: cleanStr(raw.phone, 32) } : {}),
    linkedinUrl: cleanUrl(raw.linkedinUrl),
    githubUrl: cleanUrl(raw.githubUrl),
    portfolioUrl: cleanUrl(raw.portfolioUrl),
    education,
    skills,
    experiences,
    projects,
    credentials,
    updatedAt: new Date().toISOString(),
  };
}

const unavailable = { ok: false as const, status: 503, error: 'Career ID storage is unavailable.' };
const conflict = { ok: false as const, status: 409, error: 'That handle is reserved or your account already has a permanent Career ID handle.' };

export async function publishStudentProfile(raw: Partial<CareerIdProfile>, ownerId: string) {
  const profile = sanitizeToPublicProfile(raw);
  if (!profile) {return {ok: false as const, status: 400, error: 'Enter a valid name and profile handle.'};}
  profile.careerId = 'SYL-' + new Date().getUTCFullYear() + '-' + randomUUID().replaceAll('-', '').slice(0, 20).toUpperCase();
  try {
    if (await dbReady()) {
      const [row] = await query<{payload: PublicStudentProfile}>(
        `INSERT INTO student_career_directory (username, career_id, full_name, payload, owner_id)
          VALUES ($1,$2,$3,$4::jsonb,$5)
          ON CONFLICT (username) DO UPDATE SET full_name=EXCLUDED.full_name,
            payload=jsonb_set(EXCLUDED.payload, '{careerId}', to_jsonb(student_career_directory.career_id)),
            is_published=TRUE, updated_at=NOW()
          WHERE student_career_directory.owner_id=EXCLUDED.owner_id
          RETURNING payload`, [profile.username,profile.careerId,profile.fullName,JSON.stringify(profile),ownerId],
      );
      return row ? {ok:true as const,profile:row.payload} : conflict;
    }
    if (!localAllowed) {return unavailable;}
    const all = readLocalFile();
    const current = all.get(profile.username);
    if ((current && current.ownerId !== ownerId) ||
        [...all.values()].some(entry => entry.ownerId === ownerId && entry.profile.username !== profile.username)) {return conflict;}
    if (current) {profile.careerId = current.profile.careerId;}
    all.set(profile.username,{ownerId,published:true,profile});
    writeLocalFile(all);
    return {ok:true as const,profile};
  } catch (error) {
    return (error as {code?: string}).code === '23505' ? conflict : unavailable;
  }
}

export async function unpublishStudentProfile(usernameRaw: string, ownerId: string) {
  const username = normalizeUsername(usernameRaw);
  try {
    if (await dbReady()) {
      const rows = await query('UPDATE student_career_directory SET is_published=FALSE WHERE owner_id=$1 AND username=$2 RETURNING username', [ownerId,username]);
      return rows.length ? {ok:true as const} : conflict;
    }
    if (!localAllowed) {return unavailable;}
    const all = readLocalFile();
    const current = all.get(username);
    if (!current || current.ownerId !== ownerId) {return conflict;}
    all.set(username,{...current,published:false});
    writeLocalFile(all);
    return {ok:true as const};
  } catch {return unavailable;}
}

export async function listPublicStudentProfiles(filters?: {
  q?: string;
  availability?: string;
  year?: string;
  skill?: string;
}): Promise<PublicStudentProfile[]> {
  let profiles: PublicStudentProfile[] = [];
  if (await dbReady()) {
    try {
      const rows = await query<{ payload: PublicStudentProfile }>(
        `SELECT payload FROM student_career_directory WHERE is_published ORDER BY updated_at DESC LIMIT 200`,
      );
      profiles = rows.map((r) => r.payload).filter(Boolean);
    } catch {
      profiles = [];
    }
  }
  if (localAllowed) {
    profiles = [...readLocalFile().values()].filter(entry => entry.published).map(entry => entry.profile).toSorted((a, b) =>
      (b.updatedAt || '').localeCompare(a.updatedAt || ''),
    );
  }

  const q = filters?.q?.trim().toLowerCase() ?? '';
  const avail = filters?.availability?.trim() ?? '';
  const year = filters?.year?.trim() ?? '';
  const skill = filters?.skill?.trim().toLowerCase() ?? '';

  return profiles.filter((p) => {
    if (avail && avail !== 'All' && p.availability !== avail) { return false; }
    if (year && year !== 'All' && !p.education.some((e) => e.graduationYear === year)) { return false; }
    if (skill && !p.skills.some((s) => s.name.toLowerCase().includes(skill))) { return false; }
    if (q) {
      const hay = [
        p.fullName,
        p.username,
        p.headline,
        p.summary,
        p.city,
        ...p.targetRoles,
        ...p.education.map((e) => `${e.institution} ${e.branch} ${e.qualification}`),
        ...p.skills.map((s) => s.name),
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(q)) { return false; }
    }
    return true;
  });
}

export async function getPublicStudentProfile(usernameRaw: string): Promise<PublicStudentProfile | null> {
  const username = normalizeUsername(usernameRaw);
  if (!username) { return null; }

  if (await dbReady()) {
    try {
      const rows = await query<{ payload: PublicStudentProfile }>(
        `SELECT payload FROM student_career_directory WHERE username = $1 AND is_published LIMIT 1`,
        [username],
      );
      if (rows[0]?.payload) { return rows[0].payload; }
    } catch {
      // fall through
    }
  }

  if (!localAllowed) {return null;}
  const entry = readLocalFile().get(username);
  return entry?.published ? entry.profile : null;
}
