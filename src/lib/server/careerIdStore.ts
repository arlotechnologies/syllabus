import {
  type CareerIdProfile,
  type CoverTemplateId,
  type CredentialRecord,
  type EducationRecord,
  type ExperienceRecord,
  type ProjectRecord,
  type SkillEntry,
  safeHttpUrl,
} from '@/lib/careerId';
import { dbReady, query } from '@/lib/server/db';
import { validateUsername, normalizeUsername } from '@/lib/username';
import fs from 'node:fs';
import path from 'node:path';

/** Strictly privacy-filtered public student profile for LinkedIn-style `/students` & `/u/[username]`. */
export interface PublicStudentProfile {
  careerId: string;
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

const memoryStore = new Map<string, PublicStudentProfile>();
let loadedFile = false;

function readLocalFile(): void {
  if (loadedFile) { return; }
  loadedFile = true;
  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8')) as PublicStudentProfile[];
      if (Array.isArray(raw)) {
        for (const p of raw) {
          if (p && typeof p.username === 'string') {
            memoryStore.set(p.username, p);
          }
        }
      }
    }
  } catch {
    // fallback to empty in-memory map if filesystem is unavailable
  }
}

function writeLocalFile(): void {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(DATA_FILE, JSON.stringify(Array.from(memoryStore.values()), null, 2), 'utf8');
  } catch {
    // serverless/read-only filesystem gracefully keeps in-memory state
  }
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
          ? s.evidence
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
          ? c.status
          : 'self-reported') as CredentialRecord['status'],
      })).filter((c) => c.name)
    : [];

  return {
    careerId: cleanStr(raw.careerId, 32) || 'SYL-STUDENT',
    username,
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
    ...(vis.showEmail && raw.email ? { email: cleanStr(raw.email, 160) } : {}),
    ...(vis.showPhone && raw.phone ? { phone: cleanStr(raw.phone, 32) } : {}),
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

export async function publishStudentProfile(raw: Partial<CareerIdProfile>): Promise<{ ok: boolean; profile?: PublicStudentProfile; error?: string }> {
  const sanitized = sanitizeToPublicProfile(raw);
  if (!sanitized) {
    return { ok: false, error: 'Enter a valid full name and username (3–30 lowercase letters, numbers, hyphens) before publishing.' };
  }

  if (await dbReady()) {
    try {
      await query(
        `INSERT INTO student_career_directory (username, career_id, full_name, payload, updated_at)
         VALUES ($1, $2, $3, $4::jsonb, NOW())
         ON CONFLICT (username) DO UPDATE
           SET career_id = EXCLUDED.career_id,
               full_name = EXCLUDED.full_name,
               payload = EXCLUDED.payload,
               updated_at = NOW()`,
        [sanitized.username, sanitized.careerId, sanitized.fullName, JSON.stringify(sanitized)],
      );
      return { ok: true, profile: sanitized };
    } catch {
      // fall through to local store if table not yet migrated
    }
  }

  readLocalFile();
  memoryStore.set(sanitized.username, sanitized);
  writeLocalFile();
  return { ok: true, profile: sanitized };
}

export async function unpublishStudentProfile(usernameRaw: string): Promise<void> {
  const username = normalizeUsername(usernameRaw);
  if (!username) { return; }
  if (await dbReady()) {
    try {
      await query(`DELETE FROM student_career_directory WHERE username = $1`, [username]);
    } catch {
      // fall through
    }
  }
  readLocalFile();
  memoryStore.delete(username);
  writeLocalFile();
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
        `SELECT payload FROM student_career_directory ORDER BY updated_at DESC LIMIT 200`,
      );
      profiles = rows.map((r) => r.payload).filter(Boolean);
    } catch {
      profiles = [];
    }
  }
  if (profiles.length === 0) {
    readLocalFile();
    profiles = Array.from(memoryStore.values()).toSorted((a, b) =>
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
        `SELECT payload FROM student_career_directory WHERE username = $1 LIMIT 1`,
        [username],
      );
      if (rows[0]?.payload) { return rows[0].payload; }
    } catch {
      // fall through
    }
  }

  readLocalFile();
  return memoryStore.get(username) ?? null;
}
